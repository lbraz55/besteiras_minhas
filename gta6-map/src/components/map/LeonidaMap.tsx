/**
 * O mapa em si (Leaflet). Recebe a lista de marcadores pronta e só desenha.
 * Toda a lógica (filtros, spoilers, posições) fica na página e nos serviços.
 */
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import { fromLatLng, imageBounds, toLatLng } from '../../services/map/coordinates'
import { LEONIDA_MAP, LEONIDA_TILE_URL } from '../../services/map/leonidaMap'
import type { NormalizedPoint } from '../../types/map'

export interface MapMarkerItem {
  /** Único no mapa: "a:<activityId>" ou "c:<customId>". */
  key: string
  point: NormalizedPoint
  title: string
  /** HTML do ícone (gerado por markerSvg, nunca com texto do usuário). */
  iconHtml: string
  isPin?: boolean
}

export type MapMode = 'oficial' | 'exploracao'

interface Props {
  markers: MapMarkerItem[]
  selectedKey: string | null
  onSelect: (key: string) => void
  onMapClick: (point: NormalizedPoint) => void
  mode: MapMode
  /** Quando muda, o mapa voa até o ponto. */
  focus: { point: NormalizedPoint; seq: number } | null
  picking: boolean
  /** Rota de 100%: pontos na ordem a seguir (desenha linha e números). */
  route?: NormalizedPoint[]
  /** Avisa a área visível (normalizada) e o zoom sempre que o mapa para de mexer. */
  onViewChange?: (view: MapView) => void
}

export interface MapView {
  bounds: { min: NormalizedPoint; max: NormalizedPoint }
  zoom: number
}

const bounds = imageBounds(LEONIDA_MAP)
const iconCache = new Map<string, L.DivIcon>()

function iconFor(html: string, selected: boolean, isPin: boolean): L.DivIcon {
  const cacheKey = `${selected}|${isPin}|${html}`
  let icon = iconCache.get(cacheKey)
  if (!icon) {
    const size = selected ? 40 : 30
    icon = L.divIcon({
      html,
      className: `gta-marker${selected ? ' gta-marker--selected' : ''}`,
      iconSize: [size, size],
      iconAnchor: isPin ? [size / 2, size * 0.92] : [size / 2, size / 2],
    })
    iconCache.set(cacheKey, icon)
  }
  return icon
}

const routeIcons = new Map<number, L.DivIcon>()
function routeIcon(n: number): L.DivIcon {
  let icon = routeIcons.get(n)
  if (!icon) {
    icon = L.divIcon({
      html: `<span>${n}</span>`,
      className: 'gta-route-number',
      iconSize: [20, 20],
      iconAnchor: [-6, 24],
    })
    routeIcons.set(n, icon)
  }
  return icon
}

function ClickHandler({ onMapClick }: { onMapClick: Props['onMapClick'] }) {
  useMapEvents({
    click(event) {
      onMapClick(fromLatLng([event.latlng.lat, event.latlng.lng], LEONIDA_MAP))
    },
  })
  return null
}

function ViewReporter({ onViewChange }: { onViewChange?: Props['onViewChange'] }) {
  const map = useMap()
  useEffect(() => {
    if (!onViewChange) return
    const report = () => {
      const b = map.getBounds()
      const nw = fromLatLng([b.getNorth(), b.getWest()], LEONIDA_MAP)
      const se = fromLatLng([b.getSouth(), b.getEast()], LEONIDA_MAP)
      onViewChange({ bounds: { min: nw, max: se }, zoom: map.getZoom() })
    }
    report()
    map.on('moveend zoomend', report)
    return () => {
      map.off('moveend zoomend', report)
    }
  }, [map, onViewChange])
  return null
}

function FocusController({ focus }: { focus: Props['focus'] }) {
  const map = useMap()
  useEffect(() => {
    if (!focus) return
    map.flyTo(toLatLng(focus.point, LEONIDA_MAP), Math.max(map.getZoom(), 4), { duration: 0.6 })
  }, [focus, map])
  return null
}

export function LeonidaMap({ markers, selectedKey, onSelect, onMapClick, mode, focus, picking, onViewChange, route }: Props) {
  const padded = useMemo(() => L.latLngBounds(bounds).pad(0.15), [])

  return (
    <div
      role="region"
      aria-label="Mapa de Leonida"
      className={`h-full w-full ${mode === 'exploracao' ? 'map-explore' : ''} ${picking ? 'map-picking' : ''}`}
    >
      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        maxBounds={padded}
        minZoom={0}
        maxZoom={LEONIDA_MAP.maxZoom}
        zoomSnap={0.25}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          url={LEONIDA_TILE_URL}
          tileSize={LEONIDA_MAP.tileSize}
          minZoom={0}
          maxNativeZoom={LEONIDA_MAP.maxNativeZoom}
          maxZoom={LEONIDA_MAP.maxZoom}
          bounds={bounds}
          noWrap
          attribution={LEONIDA_MAP.attribution}
        />
        <ZoomControl position="bottomright" zoomInTitle="Aproximar" zoomOutTitle="Afastar" />
        <ClickHandler onMapClick={onMapClick} />
        <FocusController focus={focus} />
        <ViewReporter onViewChange={onViewChange} />
        {route && route.length > 1 && (
          <Polyline
            positions={route.map((p) => toLatLng(p, LEONIDA_MAP))}
            pathOptions={{ color: '#36bbd0', weight: 3, dashArray: '6 6', opacity: 0.9 }}
          />
        )}
        {route?.map((p, i) => (
          <Marker
            key={`rota-${i}`}
            position={toLatLng(p, LEONIDA_MAP)}
            icon={routeIcon(i + 1)}
            interactive={false}
            keyboard={false}
            zIndexOffset={2000}
          />
        ))}
        {markers.map((m) => (
          <Marker
            key={m.key}
            position={toLatLng(m.point, LEONIDA_MAP)}
            icon={iconFor(m.iconHtml, m.key === selectedKey, Boolean(m.isPin))}
            title={m.title}
            alt={m.title}
            zIndexOffset={m.key === selectedKey ? 1000 : 0}
            eventHandlers={{
              click: (event) => {
                L.DomEvent.stopPropagation(event)
                onSelect(m.key)
              },
            }}
          />
        ))}
      </MapContainer>
    </div>
  )
}
