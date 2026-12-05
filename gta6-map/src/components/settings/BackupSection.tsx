import { useRef, useState } from 'react'
import type { BackupFile, BackupSummary } from '../../services/backup/backupService'
import { db } from '../../services/database/db'

const btn = 'min-h-11 rounded-lg border px-4 text-sm font-medium transition-colors disabled:opacity-50'
// O serviço de backup (com o validador zod) só é baixado quando você usa o backup.
const loadBackup = () => import('../../services/backup/backupService')

const formatDate = (iso: string) => new Date(iso).toLocaleString('pt-BR')

type Message = { kind: 'ok' | 'error'; text: string } | null

export function BackupSection() {
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message>(null)
  const [pending, setPending] = useState<{ backup: BackupFile; summary: BackupSummary; fileName: string } | null>(null)

  const doExport = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const { exportBackup, backupFileName } = await loadBackup()
      const backup = await exportBackup(db, __APP_VERSION__)
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = backupFileName()
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage({ kind: 'ok', text: `Backup salvo como ${link.download}. Guarde este arquivo em um lugar seguro.` })
    } catch (error) {
      setMessage({ kind: 'error', text: `Não foi possível exportar: ${error instanceof Error ? error.message : String(error)}` })
    } finally {
      setBusy(false)
    }
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setMessage(null)
    setPending(null)
    try {
      const { parseBackup, summarizeBackup } = await loadBackup()
      const backup = parseBackup(await file.text())
      setPending({ backup, summary: await summarizeBackup(db, backup), fileName: file.name })
    } catch (error) {
      setMessage({ kind: 'error', text: error instanceof Error ? error.message : String(error) })
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const confirmImport = async () => {
    if (!pending) return
    setBusy(true)
    try {
      const { restoreBackup } = await loadBackup()
      await restoreBackup(db, pending.backup)
      setMessage({ kind: 'ok', text: 'Backup importado. Seus dados foram substituídos pelos do arquivo.' })
      setPending(null)
    } catch (error) {
      setMessage({ kind: 'error', text: `A importação falhou e nada foi alterado: ${error instanceof Error ? error.message : String(error)}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-xl border border-line bg-panel p-5" aria-labelledby="backup-title">
      <h2 id="backup-title" className="font-display text-lg font-medium uppercase">Backup</h2>
      <p className="mt-1 text-sm text-muted">
        Seus dados ficam só neste aparelho. Exporte um backup para não perder o progresso (ao limpar o navegador, por
        exemplo) ou para levá-lo a outro aparelho. O arquivo guarda progresso, anotações, favoritos, capítulos, pontos e
        posições no mapa.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void doExport()} className={`${btn} border-cyan/60 text-cyan hover:bg-panel-hover`}>
          Exportar backup (JSON)
        </button>
        <button type="button" disabled={busy} onClick={() => fileInput.current?.click()} className={`${btn} border-line hover:bg-panel-hover`}>
          Importar backup…
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Escolher arquivo de backup"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>

      {pending && (
        <div role="alertdialog" aria-labelledby="confirm-title" className="mt-4 rounded-xl border border-gold/60 bg-surface p-4 text-sm">
          <h3 id="confirm-title" className="font-display text-base text-gold uppercase">Confirmar importação</h3>
          <p className="mt-1">
            Arquivo <strong>{pending.fileName}</strong>, criado em {formatDate(pending.summary.exportedAt)}.
          </p>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-muted sm:grid-cols-3">
            <li>{pending.summary.completed} concluídas</li>
            <li>{pending.summary.inProgress} em andamento</li>
            <li>{pending.summary.favorites} favoritas</li>
            <li>{pending.summary.notes} anotações</li>
            <li>{pending.summary.customMarkers} pontos no mapa</li>
            <li>{pending.summary.userPositions} posições marcadas</li>
          </ul>
          {pending.summary.unknownActivityIds.length > 0 && (
            <p className="mt-2 text-warn">
              {pending.summary.unknownActivityIds.length} atividade(s) do backup não existem no catálogo atual. Elas serão
              guardadas mesmo assim e voltam a aparecer se o catálogo as tiver de novo.
            </p>
          )}
          <p className="mt-3 font-medium">
            Isto vai <span className="text-danger">substituir todos os seus dados atuais</span> pelos do arquivo. Se quiser
            guardar o estado atual, exporte um backup antes.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => void confirmImport()} className={`${btn} border-danger/70 text-danger hover:bg-panel`}>
              Substituir meus dados
            </button>
            <button type="button" disabled={busy} onClick={() => setPending(null)} className={`${btn} border-line hover:bg-panel`}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <p aria-live="polite" className={`mt-3 text-sm ${message?.kind === 'error' ? 'text-danger' : 'text-ok'}`}>
        {message?.text}
      </p>
    </section>
  )
}
