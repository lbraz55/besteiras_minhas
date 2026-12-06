import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'

const btn = 'min-h-9 rounded-lg px-3 text-sm font-medium'

/**
 * Avisos do PWA (sempre visíveis, mas discretos):
 * - sem internet;
 * - app pronto para uso offline;
 * - nova versão disponível (só atualiza quando você clicar).
 */
export function PwaStatus() {
  const online = useOnlineStatus()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW()

  // O aviso "pronto para offline" é só informativo: some sozinho para não cobrir o mapa.
  useEffect(() => {
    if (!offlineReady) return
    const timer = setTimeout(() => setOfflineReady(false), 6000)
    return () => clearTimeout(timer)
  }, [offlineReady, setOfflineReady])

  return (
    <div className="pointer-events-none fixed inset-x-2 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-[1100] flex flex-col items-center gap-2 md:bottom-4 md:left-auto md:right-4 md:items-end">
      {!online && (
        <p role="status" className="pointer-events-auto max-w-md rounded-xl border border-warn/60 bg-surface px-4 py-2 text-sm shadow-xl">
          <strong className="text-warn">Sem internet.</strong> Seus dados continuam salvos neste aparelho. No mapa, só
          aparecem as áreas que você já viu ou salvou.
        </p>
      )}
      {offlineReady && (
        <div role="status" className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-ok/60 bg-surface px-4 py-2 text-sm shadow-xl">
          <span>App pronto para uso sem internet.</span>
          <button type="button" className={`${btn} text-cyan hover:bg-panel`} onClick={() => setOfflineReady(false)}>OK</button>
        </div>
      )}
      {needRefresh && (
        <div role="alert" className="pointer-events-auto flex max-w-md flex-wrap items-center gap-2 rounded-xl border border-pink/60 bg-surface px-4 py-2 text-sm shadow-xl">
          <span className="flex-1">Nova versão disponível. Seu progresso não é afetado.</span>
          <button type="button" className={`${btn} bg-pink text-bg`} onClick={() => void updateServiceWorker(true)}>Atualizar</button>
          <button type="button" className={`${btn} text-muted hover:bg-panel`} onClick={() => setNeedRefresh(false)}>Depois</button>
        </div>
      )}
    </div>
  )
}
