import { describe, expect, it } from 'vitest'
import { LEONIDA_MAP as meta } from '../map/leonidaMap'
import { tilesForBounds, tileUrl } from './tileCache'

const all = { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } }

describe('tiles para uso offline', () => {
  it('o mapa inteiro, do zoom 0 ao 5, tem os 970 tiles gerados', () => {
    expect(tilesForBounds(all, 0, meta)).toHaveLength(970)
  })

  it('zoom 5 do mapa inteiro = 23 × 31 tiles', () => {
    expect(tilesForBounds(all, 5, meta)).toHaveLength(23 * 31)
  })

  it('uma área pequena no zoom máximo pede poucos tiles', () => {
    const tiles = tilesForBounds({ min: { x: 0.6, y: 0.5 }, max: { x: 0.65, y: 0.53 } }, 5, meta)
    expect(tiles.length).toBeGreaterThan(0)
    expect(tiles.length).toBeLessThan(10)
    expect(tiles.every((t) => t.z === 5)).toBe(true)
  })

  it('nunca pede tiles fora da imagem', () => {
    const tiles = tilesForBounds({ min: { x: -1, y: -1 }, max: { x: 2, y: 2 } }, 0, meta)
    expect(tiles).toHaveLength(970)
  })

  it('monta o endereço do tile', () => {
    expect(tileUrl('/maps/tiles/leonida/{z}/{x}/{y}.webp', { z: 3, x: 1, y: 2 })).toBe('/maps/tiles/leonida/3/1/2.webp')
  })
})
