import { describe, expect, it } from 'vitest'
import { fromLatLng, gridCell, imageBounds, isInsideFrame, pixelDistance, toLatLng, toPixel } from './coordinates'
import { LEONIDA_MAP as meta } from './leonidaMap'

describe('transformação de coordenadas', () => {
  it('canto superior esquerdo = (0,0) no Leaflet', () => {
    expect(toLatLng({ x: 0, y: 0 }, meta)).toEqual([-0, 0])
  })

  it('canto inferior direito = tamanho da imagem / 2^5', () => {
    expect(toLatLng({ x: 1, y: 1 }, meta)).toEqual([-7900 / 32, 5775 / 32])
    expect(imageBounds(meta)).toEqual([[-7900 / 32, 0], [0, 5775 / 32]])
  })

  it('ida e volta devolve o mesmo ponto', () => {
    for (const p of [{ x: 0.1, y: 0.9 }, { x: 0.5, y: 0.5 }, { x: 0.6634, y: 0.5199 }]) {
      const back = fromLatLng(toLatLng(p, meta), meta)
      expect(back.x).toBeCloseTo(p.x, 10)
      expect(back.y).toBeCloseTo(p.y, 10)
    }
  })

  it('clique fora da imagem é limitado à borda', () => {
    expect(fromLatLng([10, -10], meta)).toEqual({ x: 0, y: 0 })
  })

  it('converte para pixels da imagem original', () => {
    expect(toPixel({ x: 0.5, y: 0.5 }, meta)).toEqual({ px: 2887.5, py: 3950 })
  })

  it('distância em pixels', () => {
    expect(pixelDistance({ x: 0, y: 0 }, { x: 600 / 5775, y: 800 / 7900 }, meta)).toBeCloseTo(1000)
  })
})

describe('grade do pôster', () => {
  it.each(meta.controlPoints.map((c) => [c.label, c.expectedCell, c] as const))(
    'ponto de controle %s cai em %s',
    (_label, expected, point) => {
      expect(gridCell(point, meta)).toBe(expected)
    },
  )

  it('fora da moldura não tem quadrante', () => {
    expect(isInsideFrame({ x: 0.01, y: 0.01 }, meta)).toBe(false)
    expect(gridCell({ x: 0.01, y: 0.01 }, meta)).toBeNull()
  })

  it('primeira e última células', () => {
    expect(gridCell({ x: 200 / 5775, y: 200 / 7900 }, meta)).toBe('A1')
    expect(gridCell({ x: 5570 / 5775, y: 7690 / 7900 }, meta)).toBe('M9')
  })
})
