/**
 * Transformação de coordenadas do mapa (funções puras, testadas).
 *
 *   normalizado (0..1)  →  pixel da imagem  →  LatLng do Leaflet (CRS.Simple)
 *
 * No CRS.Simple do Leaflet, no zoom nativo Z, 1 pixel da imagem = 1 / 2^Z unidade:
 *   lat = −pixel_y / 2^Z     lng = pixel_x / 2^Z
 * O sinal negativo existe porque, no Leaflet, a latitude cresce para cima.
 */
import type { MapMeta, NormalizedPoint } from '../../types/map'

export type LatLngTuple = [number, number]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function toPixel(point: NormalizedPoint, meta: MapMeta): { px: number; py: number } {
  return { px: point.x * meta.imageWidth, py: point.y * meta.imageHeight }
}

export function fromPixel(px: number, py: number, meta: MapMeta): NormalizedPoint {
  return { x: px / meta.imageWidth, y: py / meta.imageHeight }
}

export function toLatLng(point: NormalizedPoint, meta: MapMeta): LatLngTuple {
  const scale = 2 ** meta.maxNativeZoom
  const { px, py } = toPixel(point, meta)
  return [-py / scale, px / scale]
}

/** Converte um clique do Leaflet de volta para coordenadas normalizadas (limitadas a 0..1). */
export function fromLatLng([lat, lng]: LatLngTuple, meta: MapMeta): NormalizedPoint {
  const scale = 2 ** meta.maxNativeZoom
  return { x: clamp01((lng * scale) / meta.imageWidth), y: clamp01((-lat * scale) / meta.imageHeight) }
}

/** Limites da imagem em LatLng: [[sul, oeste], [norte, leste]]. */
export function imageBounds(meta: MapMeta): [LatLngTuple, LatLngTuple] {
  const scale = 2 ** meta.maxNativeZoom
  return [
    [-meta.imageHeight / scale, 0],
    [0, meta.imageWidth / scale],
  ]
}

export function isInsideFrame(point: NormalizedPoint, meta: MapMeta): boolean {
  const { px, py } = toPixel(point, meta)
  const f = meta.frame
  return px >= f.left && px < f.right && py >= f.top && py < f.bottom
}

/** Quadrante da grade do pôster (ex.: "G7"), ou null fora da moldura. */
export function gridCell(point: NormalizedPoint, meta: MapMeta): string | null {
  if (!isInsideFrame(point, meta)) return null
  const { px, py } = toPixel(point, meta)
  const g = meta.grid
  const col = Math.min(g.columns, Math.max(1, Math.floor((px - g.originX) / g.cellSize) + 1))
  const row = Math.min(g.rows - 1, Math.max(0, Math.floor((py - g.originY) / g.cellSize)))
  return `${String.fromCharCode(65 + row)}${col}`
}

/** Distância entre dois pontos, em pixels da imagem original. */
export function pixelDistance(a: NormalizedPoint, b: NormalizedPoint, meta: MapMeta): number {
  const pa = toPixel(a, meta)
  const pb = toPixel(b, meta)
  return Math.hypot(pa.px - pb.px, pa.py - pb.py)
}
