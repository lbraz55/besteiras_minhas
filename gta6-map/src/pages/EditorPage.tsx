import { useState } from 'react'
import { Link } from 'react-router'
import { VerificationBadge } from '../components/ui/Badges'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData, type AppData } from '../hooks/useAppData'
import { discardCatalogEdit, exportCatalog, saveCatalogEdit } from '../services/admin/catalogEditor'
import { normalizeText } from '../services/catalog/filters'
import { db } from '../services/database/db'
import type { Activity, Verification } from '../types/catalog'

const input = 'w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text'
const btn = 'min-h-11 rounded-lg border px-4 text-sm font-medium disabled:opacity-50'
const VERIFICATIONS: [Verification, string][] = [
  ['confirmada', 'Confirmada (conferi no jogo)'],
  ['em_verificacao', 'Em verificação'],
  ['nao_confirmada', 'Não confirmada'],
  ['demo', 'Demonstração'],
]

function EditForm({ activity, data, onDone }: { activity: Activity; data: AppData; onDone: () => void }) {
  const [f, setF] = useState({
    name: activity.name,
    description: activity.description,
    instructions: activity.instructions,
    stealthTip: activity.stealthTip,
    tips: activity.tips.join('\n'),
    reward: activity.reward,
    verification: activity.verification,
    regionId: activity.regionId ?? '',
    missable: activity.missable === undefined ? '' : String(activity.missable),
  })
  const [error, setError] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const edited = data.catalogEdits.has(activity.id)

  const save = async () => {
    setError('')
    try {
      await saveCatalogEdit(db, activity.id, {
        name: f.name.trim(),
        description: f.description.trim(),
        instructions: f.instructions.trim(),
        stealthTip: f.stealthTip.trim(),
        tips: f.tips.split('\n').map((t) => t.trim()).filter(Boolean),
        reward: f.reward.trim(),
        verification: f.verification,
        regionId: f.regionId || undefined,
        missable: f.missable === '' ? undefined : f.missable === 'true',
      })
      onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void save() }}>
      <label className="block text-xs text-muted">Nome<input className={input} value={f.name} onChange={set('name')} required /></label>
      <label className="block text-xs text-muted">Descrição (sem spoilers)<textarea className={input} rows={2} value={f.description} onChange={set('description')} /></label>
      <label className="block text-xs text-muted">Como fazer<textarea className={input} rows={2} value={f.instructions} onChange={set('instructions')} /></label>
      <label className="block text-xs text-muted">Abordagem furtiva (stealth) — só o que você testou ou tem fonte<textarea className={input} rows={3} value={f.stealthTip} onChange={set('stealthTip')} /></label>
      <label className="block text-xs text-muted">Dicas (uma por linha)<textarea className={input} rows={3} value={f.tips} onChange={set('tips')} /></label>
      <label className="block text-xs text-muted">Recompensa confirmada<input className={input} value={f.reward} onChange={set('reward')} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-xs text-muted">Verificação
          <select className={input} value={f.verification} onChange={set('verification')}>
            {VERIFICATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="block text-xs text-muted">Condado
          <select className={input} value={f.regionId} onChange={set('regionId')}>
            <option value="">Não informado</option>
            {data.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <label className="block text-xs text-muted">Pode ser perdida?
          <select className={input} value={f.missable} onChange={set('missable')}>
            <option value="">Não informado</option>
            <option value="true">Sim</option>
            <option value="false">Não</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-muted">
        Posição no mapa: use <Link className="text-cyan underline" to={`/mapa?posicionar=${activity.id}`}>Marcar posição no mapa</Link>. Ela entra na exportação.
      </p>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${btn} border-pink/60 text-pink-soft hover:bg-panel-hover`}>Salvar correção</button>
        <button type="button" className={`${btn} border-line hover:bg-panel-hover`} onClick={onDone}>Cancelar</button>
        {edited && (
          <button type="button" className={`${btn} border-line hover:bg-panel-hover`} onClick={() => { void discardCatalogEdit(db, activity.id); onDone() }}>
            Descartar correção
          </button>
        )}
      </div>
    </form>
  )
}

export function EditorPage() {
  const data = useAppData()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  if (!data) return <LoadingState />
  const q = normalizeText(query)
  const list = data.allActivities.filter((a) => !q || normalizeText(`${a.name} ${a.id}`).includes(q)).slice(0, 40)
  const current = editing ? data.allActivities.find((a) => a.id === editing) : undefined

  const doExport = async () => {
    setMessage(null)
    try {
      const catalog = await exportCatalog(db)
      const url = URL.createObjectURL(new Blob([JSON.stringify(catalog, null, 2) + '\n'], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'catalog.json'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage({ kind: 'ok', text: `catalog.json exportado (${catalog.activities.length} atividades, versão ${catalog.catalogVersion}).` })
    } catch (e) {
      setMessage({ kind: 'error', text: `O catálogo não passou na validação: ${e instanceof Error ? e.message : String(e)}` })
    }
  }

  return (
    <>
      <PageHeader title="Editor do catálogo" subtitle="Corrija atividades com o que você confere no jogo e exporte um catálogo atualizado." />
      <div className="space-y-4">
        <section className="rounded-xl border border-gold/50 bg-surface p-4 text-sm">
          <h2 className="font-display text-base text-gold uppercase">Como funciona</h2>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted">
            <li>Suas correções valem na hora, mas só <strong className="text-text">neste aparelho</strong> (e vão junto no backup).</li>
            <li>“Exportar catalog.json” gera o catálogo completo, validado, com suas correções e as posições que você marcou no mapa.</li>
            <li>Para valer para todo mundo, substitua <code>gta6-map/src/data/catalog/catalog.json</code> por esse arquivo e faça um commit (passo a passo em <code>docs/CATALOGO.md</code>).</li>
          </ol>
          <p className="mt-2 text-muted">
            Proteção: num app sem servidor, qualquer senha no navegador poderia ser burlada. O que protege o catálogo oficial é
            que só quem tem acesso ao repositório consegue fazer o commit.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={`${btn} border-cyan/60 text-cyan hover:bg-panel-hover`} onClick={() => void doExport()}>Exportar catalog.json</button>
          <span className="text-sm text-muted">{data.catalogEdits.size} correção(ões) · {data.userPositions.size} posição(ões) marcada(s)</span>
        </div>
        <p aria-live="polite" className={`text-sm ${message?.kind === 'error' ? 'text-danger' : 'text-ok'}`}>{message?.text}</p>

        {current ? (
          <section className="rounded-xl border border-line bg-panel p-4">
            <h2 className="mb-3 font-display text-lg uppercase">Editando: {current.name}</h2>
            <EditForm key={current.id} activity={current} data={data} onDone={() => setEditing(null)} />
          </section>
        ) : (
          <section className="space-y-2">
            <label className="block">
              <span className="sr-only">Buscar atividade para editar</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar pelo nome ou ID…" className={`${input} min-h-11`} />
            </label>
            <ul className="space-y-1">
              {list.map((a) => (
                <li key={a.id} className="flex items-center gap-2 rounded-lg bg-panel px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate">{a.name}</span>
                  {data.catalogEdits.has(a.id) && <span className="text-xs text-gold">editada</span>}
                  <VerificationBadge value={a.verification} />
                  <button type="button" className="min-h-9 rounded-lg px-3 text-cyan hover:bg-panel-hover" onClick={() => setEditing(a.id)}>Editar</button>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">Mostrando até 40 resultados. Refine a busca para achar outros.</p>
          </section>
        )}
      </div>
    </>
  )
}
