import { useEffect, useState } from 'react'
import { isStandalone, useInstallPrompt } from '../../hooks/useInstallPrompt'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { AVERAGE_TILE_BYTES, cacheSupported, clearCachedTiles, countCachedTiles } from '../../services/offline/tileCache'

const btn = 'min-h-11 rounded-lg border px-4 text-sm font-medium transition-colors disabled:opacity-50'
const canPersist = () => typeof navigator !== 'undefined' && 'storage' in navigator && 'persist' in navigator.storage
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`

interface StorageInfo {
  usage?: number
  quota?: number
  persisted?: boolean
}

export function OfflineSection() {
  const online = useOnlineStatus()
  const { canInstall, install } = useInstallPrompt()
  const [tiles, setTiles] = useState<number | null>(null)
  const [storage, setStorage] = useState<StorageInfo>({})
  const [swActive, setSwActive] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const refresh = async () => {
    setTiles(await countCachedTiles())
    const estimate = await navigator.storage?.estimate?.()
    const persisted = await navigator.storage?.persisted?.()
    setStorage({ usage: estimate?.usage, quota: estimate?.quota, persisted })
    setSwActive(Boolean(navigator.serviceWorker?.controller))
  }

  // Lê o estado do armazenamento (assíncrono) ao abrir a seção.
  useEffect(() => {
    void Promise.resolve().then(refresh)
  }, [])

  const requestPersist = async () => {
    const granted = await navigator.storage?.persist?.()
    setMessage(granted ? 'Pronto: o navegador não vai apagar seus dados para liberar espaço.' : 'O navegador não concedeu agora. Ele costuma conceder para apps instalados ou muito usados.')
    void refresh()
  }

  return (
    <section className="space-y-4 rounded-xl border border-line bg-panel p-5" aria-labelledby="offline-title">
      <h2 id="offline-title" className="font-display text-lg font-medium uppercase">Uso offline e instalação</h2>

      <table className="w-full text-sm">
        <caption className="sr-only">O que funciona sem internet</caption>
        <tbody className="[&_td]:py-1.5 [&_th]:py-1.5 [&_th]:pr-3 [&_th]:text-left [&_th]:font-normal [&_th]:text-muted">
          <tr><th scope="row">Conexão agora</th><td>{online ? '● Online' : '○ Sem internet'}</td></tr>
          <tr><th scope="row">Telas, catálogo e capítulos</th><td>{swActive ? '✓ Disponíveis offline' : 'Disponíveis offline depois da primeira visita com o app instalado/atualizado'}</td></tr>
          <tr><th scope="row">Seu progresso, notas e pontos</th><td>✓ Sempre salvos neste aparelho</td></tr>
          <tr>
            <th scope="row">Mapa</th>
            <td>
              {cacheSupported()
                ? <>Só as áreas que você já viu ou salvou ({tiles ?? '…'} de 970 tiles, ≈ {mb((tiles ?? 0) * AVERAGE_TILE_BYTES)})</>
                : 'Este navegador não guarda o mapa para uso offline'}
            </td>
          </tr>
          {storage.usage !== undefined && storage.quota !== undefined && (
            <tr><th scope="row">Espaço usado pelo app</th><td>{mb(storage.usage)} de {mb(storage.quota)} disponíveis</td></tr>
          )}
          <tr><th scope="row">Proteção contra limpeza</th><td>{storage.persisted ? '✓ Ativada' : 'Não ativada'}</td></tr>
        </tbody>
      </table>

      <p className="text-sm text-muted">
        Para usar o mapa sem internet, abra o Mapa, aproxime a área que quer e toque em <strong className="text-text">“Offline”</strong>.
        O mapa inteiro nunca é baixado automaticamente.
      </p>

      <div className="flex flex-wrap gap-2">
        {!storage.persisted && canPersist() && (
          <button type="button" onClick={() => void requestPersist()} className={`${btn} border-line hover:bg-panel-hover`}>
            Pedir para não apagar meus dados
          </button>
        )}
        {(tiles ?? 0) > 0 &&
          (confirmClear ? (
            <>
              <button
                type="button"
                className={`${btn} border-danger/70 text-danger hover:bg-panel-hover`}
                onClick={async () => {
                  await clearCachedTiles()
                  setConfirmClear(false)
                  setMessage('Mapas offline apagados. Seu progresso não foi afetado.')
                  void refresh()
                }}
              >
                Confirmar: apagar mapas offline
              </button>
              <button type="button" className={`${btn} border-line hover:bg-panel-hover`} onClick={() => setConfirmClear(false)}>Cancelar</button>
            </>
          ) : (
            <button type="button" className={`${btn} border-line hover:bg-panel-hover`} onClick={() => setConfirmClear(true)}>
              Apagar mapas offline
            </button>
          ))}
      </div>

      <div className="border-t border-line pt-4">
        <h3 className="font-medium">Instalar como app</h3>
        {isStandalone() ? (
          <p className="mt-1 text-sm text-ok">✓ Você já está usando o app instalado.</p>
        ) : canInstall ? (
          <button type="button" onClick={() => void install()} className={`${btn} mt-2 border-pink/60 text-pink-soft hover:bg-panel-hover`}>
            Instalar GTA VI Map
          </button>
        ) : (
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
            <li><strong className="text-text">Android/Chrome/Edge:</strong> menu ⋮ → “Instalar app” (ou “Adicionar à tela inicial”).</li>
            <li><strong className="text-text">iPhone/iPad (Safari):</strong> botão Compartilhar → “Adicionar à Tela de Início”.</li>
            <li><strong className="text-text">Computador:</strong> ícone de instalar na barra de endereço do Chrome ou Edge.</li>
          </ul>
        )}
      </div>

      <p aria-live="polite" className="text-sm text-ok">{message}</p>
    </section>
  )
}
