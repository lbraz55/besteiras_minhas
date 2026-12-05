import { useRef, useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { LEONIDA_MAP, LEONIDA_TILE_URL } from '../../services/map/leonidaMap'
import { AVERAGE_TILE_BYTES, cacheSupported, downloadTiles, tilesForBounds, tileUrl } from '../../services/offline/tileCache'
import type { MapView } from './LeonidaMap'

const btn = 'min-h-10 rounded-lg border px-3 text-sm font-medium disabled:opacity-50'

/** Salva para uso offline os tiles da área visível (do zoom atual até o máximo). */
export function OfflineAreaPanel({ view }: { view: MapView | null }) {
  const online = useOnlineStatus()
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [result, setResult] = useState('')
  const abort = useRef<AbortController | null>(null)

  if (!cacheSupported()) return <p className="text-sm text-muted">Este navegador não permite guardar o mapa para uso offline.</p>
  if (!view) return <p className="text-sm text-muted">Carregando a área visível…</p>

  const tiles = tilesForBounds(view.bounds, Math.floor(view.zoom), LEONIDA_MAP)
  const sizeMb = ((tiles.length * AVERAGE_TILE_BYTES) / 1024 / 1024).toFixed(1).replace('.', ',')
  const running = progress !== null && progress.done < progress.total

  const start = async () => {
    abort.current = new AbortController()
    setResult('')
    setProgress({ done: 0, total: tiles.length })
    try {
      const r = await downloadTiles(
        tiles.map((t) => tileUrl(LEONIDA_TILE_URL, t)),
        (done, total) => setProgress({ done, total }),
        abort.current.signal,
      )
      setResult(
        abort.current.signal.aborted
          ? 'Download interrompido. O que já foi baixado continua salvo.'
          : `Área salva: ${r.saved} tiles novos, ${r.skipped} já estavam salvos${r.failed ? `, ${r.failed} falharam (tente de novo)` : ''}.`,
      )
    } catch (error) {
      setResult(error instanceof Error ? error.message : String(error))
    } finally {
      setProgress(null)
    }
  }

  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">
        Guarda a <strong className="text-text">área que está na tela</strong>, do zoom atual até o máximo, para ver sem
        internet. Aproxime o mapa para salvar só a região que você precisa.
      </p>
      <p>
        <span className="font-mono">{tiles.length}</span> tiles · ≈ <span className="font-mono">{sizeMb} MB</span>
        {tiles.length > 600 && <span className="block text-warn">Isto cobre boa parte do mapa. Aproxime para salvar menos.</span>}
      </p>
      {progress && (
        <div role="progressbar" aria-label="Salvando área" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done} className="h-2 overflow-hidden rounded-full bg-bg">
          <div className="h-full bg-cyan" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {running ? (
          <button type="button" className={`${btn} border-line`} onClick={() => abort.current?.abort()}>Parar</button>
        ) : (
          <button type="button" disabled={!online} className={`${btn} border-cyan/60 text-cyan hover:bg-panel-hover`} onClick={() => void start()}>
            Salvar esta área
          </button>
        )}
      </div>
      {!online && <p className="text-warn">Sem internet agora: conecte-se para salvar áreas.</p>}
      <p aria-live="polite" className="text-ok">{result}</p>
    </div>
  )
}
