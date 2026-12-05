import { describe, expect, it } from 'vitest'
import { smallCatalog } from '../../test/fixtures'
import { toProgressMap } from '../progress/progressCalc'
import { DEFAULT_MAP_FILTERS, selectMapActivities } from './mapItems'
import type { EffectivePosition } from './markersService'

const { activities } = smallCatalog()
const pos: EffectivePosition = { x: 0.5, y: 0.5, accuracy: 'aproximada', origin: 'usuario' }
const positioned = new Set(['m1', 'm2', 'livre'])
const positionOf = (a: { id: string }) => (positioned.has(a.id) ? pos : undefined)
const progress = toProgressMap([{ activityId: 'm1', status: 'concluida', favorite: false, note: '', updatedAt: '' }])

describe('marcadores do mapa', () => {
  it('só atividades com posição viram marcador; o resto é contado', () => {
    const r = selectMapActivities(activities, progress, DEFAULT_MAP_FILTERS, positionOf, () => false)
    expect(r.placed.map((p) => p.activity.id).sort()).toEqual(['livre', 'm1', 'm2'])
    expect(r.withoutPosition).toBe(1)
  })

  it('ocultar concluídas', () => {
    const r = selectMapActivities(activities, progress, { ...DEFAULT_MAP_FILTERS, hideCompleted: true }, positionOf, () => false)
    expect(r.placed.map((p) => p.activity.id)).not.toContain('m1')
  })

  it('filtros combinados: capítulo 1 + pendente', () => {
    const r = selectMapActivities(activities, progress, { ...DEFAULT_MAP_FILTERS, chapterId: 'ch1', status: 'pendente' }, positionOf, () => false)
    expect(r.placed).toHaveLength(0)
    expect(r.withoutPosition).toBe(1) // "compartilhada" passa no filtro, mas não tem posição
  })

  it('atividades com spoiler não aparecem no mapa e são contadas', () => {
    const r = selectMapActivities(activities, progress, DEFAULT_MAP_FILTERS, positionOf, (a) => a.id === 'm2')
    expect(r.placed.map((p) => p.activity.id)).not.toContain('m2')
    expect(r.hiddenBySpoiler).toBe(1)
  })
})
