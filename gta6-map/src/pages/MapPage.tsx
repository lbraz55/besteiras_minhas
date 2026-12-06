import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { LeonidaMap, type MapMarkerItem, type MapMode, type MapView } from '../components/map/LeonidaMap'
import { OfflineAreaPanel } from '../components/map/OfflineAreaPanel'
import { RoutePanel } from '../components/map/RoutePanel'
import { ActivityMapDetails, CustomMarkerDetails, NewMarkerForm } from '../components/map/MapDetailPanel'
import { MapFiltersPanel } from '../components/map/MapFiltersPanel'
import { MapLegend } from '../components/map/MapLegend'
import { LoadingState } from '../components/ui/LoadingState'
import { useAppData } from '../hooks/useAppData'
import { normalizeText } from '../services/catalog/filters'
import { db } from '../services/database/db'
import { CUSTOM_MARKER_STYLE, markerSvg, styleForCategory } from '../services/map/categoryStyle'
import { gridCell } from '../services/map/coordinates'
import { LEONIDA_MAP } from '../services/map/leonidaMap'
import { DEFAULT_MAP_FILTERS, selectMapActivities, type MapFilters } from '../services/map/mapItems'
import { addCustomMarker, setUserPosition } from '../services/map/markersService'
import { planRoute, type RouteResult } from '../services/map/route'
import { statusOf } from '../services/progress/progressCalc'
import type { NormalizedPoint } from '../types/map'

type Panel = 'filtros' | 'legenda' | 'offline' | 'rota' | null

const toolBtn = (active: boolean) =>
  [
    'min-h-10 shrink-0 rounded-lg border px-2.5 text-sm font-medium backdrop-blur transition-colors sm:px-3',
    active ? 'border-pink/70 bg-panel text-pink-soft' : 'border-line bg-surface/90 text-text hover:bg-panel',
  ].join(' ')

export function MapPage() {
  const data = useAppData()
  const [params, setParams] = useSearchParams()
  const positioningId = params.get('posicionar')

  const [mode, setMode] = useState<MapMode>('oficial')
  const [filters, setFilters] = useState<MapFilters>(DEFAULT_MAP_FILTERS)
  const [panel, setPanel] = useState<Panel>(null)
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [newPoint, setNewPoint] = useState<NormalizedPoint | null>(null)
  const [focus, setFocus] = useState<{ point: NormalizedPoint; seq: number } | null>(null)
  const [view, setView] = useState<MapView | null>(null)
  const [routeRegion, setRouteRegion] = useState('')
  const [routeCategory, setRouteCategory] = useState('')
  const [route, setRoute] = useState<RouteResult | null>(null)

  const positioning = positioningId ? data?.allActivities.find((a) => a.id === positioningId) : undefined

  const cancelModes = () => {
    setAdding(false)
    setNewPoint(null)
    if (positioningId) {
      const next = new URLSearchParams(params)
      next.delete('posicionar')
      setParams(next, { replace: true })
    }
  }

  // Esc cancela o modo atual ou fecha o painel.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (adding || newPoint || positioningId) cancelModes()
      else {
        setPanel(null)
        setSelectedKey(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const selection = useMemo(
    () => (data ? selectMapActivities(data.activities, data.progress, filters, data.positionOf, data.isActivityHidden) : undefined),
    [data, filters],
  )

  const markers: MapMarkerItem[] = useMemo(() => {
    if (!data || !selection) return []
    const items: MapMarkerItem[] = selection.placed.map(({ activity, position }) => {
      const status = statusOf(data.progress, activity.id)
      const category = data.categoryById.get(activity.categoryId)
      return {
        key: `a:${activity.id}`,
        point: position,
        title: activity.name,
        iconHtml: markerSvg(styleForCategory(activity.categoryId, category?.name), {
          done: status === 'concluida',
          inProgress: status === 'em_andamento',
          favorite: Boolean(data.progress.get(activity.id)?.favorite),
          approximate: position.accuracy !== 'exata',
        }),
      }
    })
    if (filters.showCustom) {
      for (const marker of data.customMarkers) {
        items.push({ key: `c:${marker.id}`, point: marker, title: marker.name, iconHtml: markerSvg(CUSTOM_MARKER_STYLE), isPin: true })
      }
    }
    return items
  }, [data, selection, filters.showCustom])

  if (!data || !selection) {
    return (
      <>
        <h1 className="sr-only">Mapa</h1>
        <LoadingState text="Carregando o mapa…" />
      </>
    )
  }

  const select = (key: string, point?: NormalizedPoint) => {
    setSelectedKey(key)
    setPanel(null)
    setNewPoint(null)
    if (point) setFocus({ point, seq: Date.now() })
  }

  const onMapClick = (point: NormalizedPoint) => {
    if (positioning) {
      void setUserPosition(db, positioning.id, point).then(() => {
        cancelModes()
        select(`a:${positioning.id}`)
      })
    } else if (adding) {
      setAdding(false)
      setNewPoint(point)
      setSelectedKey(null)
    } else {
      setSelectedKey(null)
    }
  }

  // Busca: atividades visíveis (sem spoiler) e pontos personalizados.
  const q = normalizeText(query)
  const searchResults = q
    ? [
        ...data.activities
          .filter((a) => !data.isActivityHidden(a) && normalizeText(a.name).includes(q))
          .map((a) => ({ key: `a:${a.id}`, name: a.name, id: a.id, point: data.positionOf(a) as NormalizedPoint | undefined, custom: false })),
        ...data.customMarkers
          .filter((m) => normalizeText(m.name).includes(q))
          .map((m) => ({ key: `c:${m.id}`, name: m.name, id: m.id, point: m as NormalizedPoint | undefined, custom: true })),
      ].slice(0, 8)
    : []

  const selectedActivity = selectedKey?.startsWith('a:') ? data.allActivities.find((a) => `a:${a.id}` === selectedKey) : undefined
  const selectedPosition = selectedActivity ? data.positionOf(selectedActivity) : undefined
  const selectedCustom = selectedKey?.startsWith('c:') ? data.customMarkers.find((m) => `c:${m.id}` === selectedKey) : undefined
  const activeFilters = (Object.keys(DEFAULT_MAP_FILTERS) as (keyof MapFilters)[]).filter((k) => filters[k] !== DEFAULT_MAP_FILTERS[k]).length

  let panelContent: ReactNode = null
  if (newPoint) {
    panelContent = (
      <NewMarkerForm
        cell={gridCell(newPoint, LEONIDA_MAP)}
        onCancel={() => setNewPoint(null)}
        onSave={async (name, note) => {
          const marker = await addCustomMarker(db, { name, note, ...newPoint })
          select(`c:${marker.id}`)
        }}
      />
    )
  } else if (selectedActivity && selectedPosition) {
    panelContent = (
      <ActivityMapDetails
        activity={selectedActivity}
        position={selectedPosition}
        data={data}
        onClose={() => setSelectedKey(null)}
        onReposition={() => {
          setSelectedKey(null)
          setParams({ posicionar: selectedActivity.id }, { replace: true })
        }}
      />
    )
  } else if (selectedCustom) {
    panelContent = <CustomMarkerDetails key={selectedCustom.id} marker={selectedCustom} onClose={() => setSelectedKey(null)} />
  } else if (panel === 'filtros') {
    panelContent = <MapFiltersPanel data={data} filters={filters} onChange={setFilters} />
  } else if (panel === 'legenda') {
    panelContent = <MapLegend categories={data.categories} />
  } else if (panel === 'offline') {
    panelContent = <OfflineAreaPanel view={view} />
  } else if (panel === 'rota') {
    const regionId = routeRegion || data.regions[0]?.id || ''
    const generate = () => {
      const start = view
        ? { x: (view.bounds.min.x + view.bounds.max.x) / 2, y: (view.bounds.min.y + view.bounds.max.y) / 2 }
        : { x: 0.5, y: 0.5 }
      setRoute(
        planRoute({
          activities: data.activities,
          chapters: data.chapters,
          progress: data.progress,
          regionId,
          unlockedOrder: data.unlockedOrder,
          start,
          positionOf: data.positionOf,
          isHidden: data.isActivityHidden,
          categoryIds: routeCategory ? [routeCategory] : [],
        }),
      )
    }
    panelContent = (
      <RoutePanel
        data={data}
        regionId={regionId}
        categoryId={routeCategory}
        onRegionChange={(id) => { setRouteRegion(id); setRoute(null) }}
        onCategoryChange={(id) => { setRouteCategory(id); setRoute(null) }}
        onGenerate={generate}
        onClear={() => setRoute(null)}
        onFocus={(point) => setFocus({ point, seq: Date.now() })}
        result={route}
      />
    )
  }

  return (
    <div className="relative h-[calc(100dvh-3.5rem-1px-env(safe-area-inset-bottom))] md:h-dvh">
      <h1 className="sr-only">Mapa</h1>
      <LeonidaMap
        markers={markers}
        selectedKey={selectedKey}
        onSelect={(key) => select(key)}
        onMapClick={onMapClick}
        mode={mode}
        focus={focus}
        picking={Boolean(positioning || adding)}
        onViewChange={setView}
        route={route?.stops.map((s) => s.position)}
      />

      {/* Barra de ferramentas sobre o mapa */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] space-y-2 p-2 sm:p-3">
        <div className="pointer-events-auto relative max-w-xl">
          <label>
            <span className="sr-only">Buscar no mapa</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar atividade ou ponto…"
              className="min-h-11 w-full rounded-xl border border-line bg-surface/95 px-3 text-sm shadow-lg backdrop-blur placeholder:text-muted focus-visible:border-cyan"
            />
          </label>
          {q && (
            <ul className="absolute inset-x-0 top-12 max-h-72 overflow-auto rounded-xl border border-line bg-surface p-1 shadow-xl" aria-label="Resultados da busca">
              {searchResults.length === 0 && <li className="p-3 text-sm text-muted">Nada encontrado.</li>}
              {searchResults.map((r) => (
                <li key={r.key}>
                  {r.point ? (
                    <button
                      type="button"
                      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-sm hover:bg-panel"
                      onClick={() => {
                        setQuery('')
                        select(r.key, r.point)
                      }}
                    >
                      <span className="truncate">{r.custom ? '★ ' : ''}{r.name}</span>
                      <span className="font-mono text-xs text-muted">{gridCell(r.point, LEONIDA_MAP) ?? ''}</span>
                    </button>
                  ) : (
                    <Link to={`/atividades/${r.id}`} className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm text-muted hover:bg-panel">
                      <span className="truncate">{r.name}</span>
                      <span className="text-xs">sem posição · abrir ficha</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pointer-events-auto flex flex-wrap gap-2">
          <button type="button" aria-pressed={panel === 'filtros'} className={toolBtn(panel === 'filtros')} onClick={() => { setSelectedKey(null); setPanel(panel === 'filtros' ? null : 'filtros') }}>
            Filtros{activeFilters > 0 ? ` (${activeFilters})` : ''}
          </button>
          <button type="button" aria-pressed={panel === 'legenda'} className={toolBtn(panel === 'legenda')} onClick={() => { setSelectedKey(null); setPanel(panel === 'legenda' ? null : 'legenda') }}>
            Legenda
          </button>
          <div role="group" aria-label="Camada do mapa" className="flex shrink-0 overflow-hidden rounded-lg border border-line">
            {(['oficial', 'exploracao'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`min-h-10 px-2.5 text-sm font-medium backdrop-blur sm:px-3 ${mode === m ? 'bg-panel text-cyan' : 'bg-surface/90 text-muted hover:text-text'}`}
              >
                {m === 'oficial' ? 'Oficial' : 'Exploração'}
              </button>
            ))}
          </div>
          <button type="button" aria-pressed={panel === 'rota'} className={toolBtn(panel === 'rota')} onClick={() => { setSelectedKey(null); setPanel(panel === 'rota' ? null : 'rota') }}>
            Rota 100%
          </button>
          <button type="button" aria-pressed={panel === 'offline'} className={toolBtn(panel === 'offline')} onClick={() => { setSelectedKey(null); setPanel(panel === 'offline' ? null : 'offline') }}>
            Offline
          </button>
          <button type="button" aria-pressed={adding} className={toolBtn(adding)} onClick={() => { if (adding) cancelModes(); else { setAdding(true); setSelectedKey(null); setPanel(null) } }}>
            {adding ? 'Cancelar ponto' : '+ Ponto'}
          </button>
        </div>

        {(adding || positioning) && (
          <p role="status" className="pointer-events-auto flex max-w-xl items-center justify-between gap-2 rounded-xl border border-gold/60 bg-surface/95 px-3 py-2 text-sm">
            <span>
              {positioning ? <>Toque no mapa onde fica <strong>{positioning.name}</strong>.</> : 'Toque no mapa onde quer criar o ponto.'}
            </span>
            <button type="button" onClick={cancelModes} className="min-h-9 rounded-lg px-2 text-cyan hover:bg-panel">Cancelar</button>
          </p>
        )}

        <p className="pointer-events-auto inline-block rounded-lg bg-surface/85 px-2 py-1 text-xs text-muted backdrop-blur">
          {selection.placed.length} no mapa · {selection.withoutPosition} sem posição
          {selection.hiddenBySpoiler > 0 && <> · {selection.hiddenBySpoiler} ocultas (spoiler)</>}
        </p>
      </div>

      {panelContent && (
        <div className="absolute inset-x-2 bottom-2 z-[1000] max-h-[60%] overflow-auto rounded-2xl border border-line bg-surface/97 p-4 shadow-2xl backdrop-blur md:inset-x-auto md:top-3 md:right-3 md:bottom-auto md:max-h-[calc(100%-1.5rem)] md:w-96">
          {panel === 'filtros' && !selectedKey && !newPoint && <h2 className="mb-3 font-display text-lg uppercase">Filtros do mapa</h2>}
          {panel === 'legenda' && !selectedKey && !newPoint && <h2 className="mb-3 font-display text-lg uppercase">Legenda</h2>}
          {panel === 'offline' && !selectedKey && !newPoint && <h2 className="mb-3 font-display text-lg uppercase">Mapa offline</h2>}
          {panel === 'rota' && !selectedKey && !newPoint && <h2 className="mb-3 font-display text-lg uppercase">Rota de 100%</h2>}
          {panelContent}
        </div>
      )}
    </div>
  )
}
