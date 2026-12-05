/**
 * Mapa offline: cache progressivo dos tiles.
 *
 * - Ao navegar, o Service Worker guarda sozinho os tiles que você viu.
 * - "Salvar área offline" baixa os tiles da área visível, do zoom atual até o
 *   máximo. O mapa inteiro NUNCA é baixado automaticamente.
 * Tudo fica no mesmo cache que o Service Worker usa (__TILE_CACHE__).
 */
import type { MapMeta, NormalizedPoint } from '../../types/map'

export interface NormalizedBounds {
  min: NormalizedPoint
  max: NormalizedPoint
}

/** Tamanho médio medido dos tiles gerados (7,5 MB / 970 tiles ≈ 7,9 kB). */
export const AVERAGE_TILE_BYTES = 7900

/** Lista os tiles {z,x,y} que cobrem a área, de zMin até o zoom nativo máximo. */
export function tilesForBounds(bounds: NormalizedBounds, zMin: number, meta: MapMeta): { z: number; x: number; y: number }[] {
  const out: { z: number; x: number; y: number }[] = []
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  const from = Math.max(0, Math.floor(zMin))
  for (let z = from; z <= meta.maxNativeZoom; z++) {
    const scale = 2 ** (z - meta.maxNativeZoom)
    const w = meta.imageWidth * scale
    const h = meta.imageHeight * scale
    const maxX = Math.ceil(w / meta.tileSize) - 1
    const maxY = Math.ceil(h / meta.tileSize) - 1
    const x0 = Math.max(0, Math.floor((clamp(bounds.min.x) * w) / meta.tileSize))
    const x1 = Math.min(maxX, Math.floor((clamp(bounds.max.x) * w - 1e-9) / meta.tileSize))
    const y0 = Math.max(0, Math.floor((clamp(bounds.min.y) * h) / meta.tileSize))
    const y1 = Math.min(maxY, Math.floor((clamp(bounds.max.y) * h - 1e-9) / meta.tileSize))
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push({ z, x, y })
  }
  return out
}

export function tileUrl(template: string, t: { z: number; x: number; y: number }): string {
  return template.replace('{z}', String(t.z)).replace('{x}', String(t.x)).replace('{y}', String(t.y))
}

export const cacheSupported = () => typeof caches !== 'undefined'

/** Baixa e guarda os tiles que ainda não estão no cache. Retorna quantos falharam. */
export async function downloadTiles(
  urls: string[],
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<{ saved: number; skipped: number; failed: number }> {
  if (!cacheSupported()) throw new Error('Este navegador não permite guardar arquivos para uso offline.')
  const cache = await caches.open(__TILE_CACHE__)
  let saved = 0
  let skipped = 0
  let failed = 0
  let done = 0
  const queue = [...urls]
  const worker = async () => {
    while (queue.length) {
      if (signal?.aborted) return
      const url = queue.shift()!
      try {
        if (await cache.match(url)) skipped++
        else {
          const response = await fetch(url, { signal })
          if (!response.ok) throw new Error(String(response.status))
          await cache.put(url, response)
          saved++
        }
      } catch {
        if (!signal?.aborted) failed++
      }
      onProgress(++done, urls.length)
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  return { saved, skipped, failed }
}

export async function countCachedTiles(): Promise<number> {
  if (!cacheSupported()) return 0
  const cache = await caches.open(__TILE_CACHE__)
  return (await cache.keys()).length
}

export async function clearCachedTiles(): Promise<void> {
  if (cacheSupported()) await caches.delete(__TILE_CACHE__)
}
