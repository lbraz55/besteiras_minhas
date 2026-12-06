import { describe, expect, it } from 'vitest'
import { activity, smallCatalog } from '../../test/fixtures'
import type { Activity } from '../../types/catalog'
import { toProgressMap } from '../progress/progressCalc'
import { nearestNeighbor, planRoute } from './route'

const { chapters } = smallCatalog()
const at = (id: string, x: number, y: number, extra: Partial<Activity> = {}) =>
  activity({ id, regionId: 'r', chapterIds: [], availability: { kind: 'independente' }, position: { x, y, accuracy: 'aproximada' }, ...extra })
const positionOf = (a: Activity) => (a.position ? { ...a.position, origin: 'catalogo' as const } : undefined)
const base = { chapters, regionId: 'r', unlockedOrder: 1, start: { x: 0, y: 0 }, positionOf, isHidden: () => false }

describe('vizinho mais próximo', () => {
  it('vai sempre para o ponto mais perto', () => {
    const pts = [{ id: 'c', position: { x: 0.9, y: 0 } }, { id: 'a', position: { x: 0.1, y: 0 } }, { id: 'b', position: { x: 0.5, y: 0 } }]
    expect(nearestNeighbor(pts, { x: 0, y: 0 }).map((p) => p.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('Rota de 100%', () => {
  it('ordena por proximidade e ignora concluídas, outras regiões e sem posição', () => {
    const acts = [at('longe', 0.9, 0.9), at('perto', 0.1, 0.1), at('meio', 0.5, 0.5), at('feita', 0.2, 0.2), at('outra', 0.1, 0.1, { regionId: 'x' }), activity({ id: 'semPos', regionId: 'r', availability: { kind: 'independente' }, chapterIds: [] })]
    const progress = toProgressMap([{ activityId: 'feita', status: 'concluida', favorite: false, note: '', updatedAt: '' }])
    const r = planRoute({ ...base, activities: acts, progress })
    expect(r.stops.map((s) => s.activity.id)).toEqual(['perto', 'meio', 'longe'])
    expect(r.withoutPosition).toBe(1)
  })

  it('atividades que podem ser perdidas vêm primeiro', () => {
    const acts = [at('perto', 0.1, 0.1), at('perdivel', 0.9, 0.9, { missable: true }), at('aviso', 0.8, 0.8, { warnings: ['x'] })]
    const r = planRoute({ ...base, activities: acts, progress: toProgressMap([]) })
    expect(r.stops.map((s) => s.activity.id)).toEqual(['aviso', 'perdivel', 'perto'])
    expect(r.stops[0].priority).toBe(true)
  })

  it('não inclui atividades de capítulos ainda não liberados nem ocultas por spoiler', () => {
    const acts = [at('futura', 0.1, 0.1, { chapterIds: ['ch3'], availability: { kind: 'exclusiva' } }), at('oculta', 0.2, 0.2), at('ok', 0.3, 0.3)]
    const r = planRoute({ ...base, activities: acts, progress: toProgressMap([]), isHidden: (a) => a.id === 'oculta' })
    expect(r.stops.map((s) => s.activity.id)).toEqual(['ok'])
    expect(r.locked).toBe(2)
  })

  it('filtra por categoria quando pedido', () => {
    const acts = [at('a', 0.1, 0.1, { categoryId: 'colecionaveis' }), at('b', 0.2, 0.2)]
    const r = planRoute({ ...base, activities: acts, progress: toProgressMap([]), categoryIds: ['colecionaveis'] })
    expect(r.stops.map((s) => s.activity.id)).toEqual(['a'])
  })
})
