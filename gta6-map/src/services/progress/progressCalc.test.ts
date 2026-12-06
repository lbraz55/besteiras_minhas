import { describe, expect, it } from 'vitest'
import { smallCatalog } from '../../test/fixtures'
import type { ActivityProgress } from '../../types/progress'
import { activitiesOfChapter, summarize, toProgressMap, visibleActivities } from './progressCalc'

const { activities } = smallCatalog()
const done = (id: string): ActivityProgress => ({ activityId: id, status: 'concluida', favorite: false, note: '', updatedAt: '' })

describe('cálculo de progresso', () => {
  it('catálogo sem progresso = 0%', () => {
    expect(summarize(activities, toProgressMap([]))).toEqual({ total: 4, completed: 0, inProgress: 0, pending: 4, percent: 0 })
  })

  it('atividade em dois capítulos conta UMA vez no total geral', () => {
    const progress = toProgressMap([done('compartilhada')])
    const all = [...activitiesOfChapter(activities, 'ch1'), ...activitiesOfChapter(activities, 'ch2')]
    // "compartilhada" aparece duas vezes na lista acima, mas só conta uma.
    expect(summarize(all, progress)).toMatchObject({ total: 3, completed: 1, percent: 33 })
  })

  it('conta para cada capítulo ao qual pertence', () => {
    const progress = toProgressMap([done('compartilhada')])
    expect(summarize(activitiesOfChapter(activities, 'ch1'), progress).completed).toBe(1)
    expect(summarize(activitiesOfChapter(activities, 'ch2'), progress).completed).toBe(1)
  })

  it('arredonda para baixo: 2 de 3 = 66%, nunca 100% antes de terminar', () => {
    const list = activities.slice(0, 3)
    expect(summarize(list, toProgressMap([done('m1'), done('m2')])).percent).toBe(66)
  })

  it('esconde dados de demonstração quando pedido', () => {
    const withDemo = [...activities, { ...activities[0], id: 'demo-x', verification: 'demo' as const }]
    expect(visibleActivities(withDemo, false)).toHaveLength(4)
    expect(visibleActivities(withDemo, true)).toHaveLength(5)
  })
})
