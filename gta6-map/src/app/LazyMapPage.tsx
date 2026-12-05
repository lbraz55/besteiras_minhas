import { lazy, Suspense } from 'react'
import { LoadingState } from '../components/ui/LoadingState'

// O Mapa (Leaflet + tiles) é carregado só quando você abre a página Mapa,
// para o resto do app abrir mais rápido. O Service Worker também guarda esse
// pedaço, então ele funciona offline.
const MapPage = lazy(() => import('../pages/MapPage').then((m) => ({ default: m.MapPage })))

export function LazyMapPage() {
  return (
    <Suspense
      fallback={
        <>
          <h1 className="sr-only">Mapa</h1>
          <LoadingState text="Carregando o mapa…" />
        </>
      }
    >
      <MapPage />
    </Suspense>
  )
}
