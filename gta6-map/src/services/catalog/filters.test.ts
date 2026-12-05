import { describe, expect, it } from 'vitest'
import { smallCatalog } from '../../test/fixtures'
import type { ActivityProgress } from '../../types/progress'
import { toProgressMap } from '../progress/progressCalc'
import { EMPTY_FILTERS, filterActivities, normalizeText, sortActivities } from './filters'

const { activities, chapters } = smallCatalog()
const progress = toProgressMap([
  { activityId: 'm1', status: 'concluida', favorite: true, note: '', updatedAt: '' } satisfies ActivityProgress,
])
const ids = (list: { id: string }[]) => list.map((a) => a.id)

describe('filtros combinados', () => {
  it('sem filtros mostra tudo', () => {
    expect(filterActivities(activities, progress, EMPTY_FILTERS)).toHaveLength(4)
  })

  it('busca ignora acentos e maiúsculas', () => {
    expect(normalizeText('Missão')).toBe('missao')
    expect(ids(filterActivities(activities, progress, { ...EMPTY_FILTERS, query: 'MISSAO um' }))).toEqual(['m1'])
  })

  it('capítulo + status juntos', () => {
    const f = { ...EMPTY_FILTERS, chapterId: 'ch1', status: 'pendente' as const }
    expect(ids(filterActivities(activities, progress, f))).toEqual(['compartilhada'])
  })

  it('categoria + região', () => {
    const f = { ...EMPTY_FILTERS, categoryId: 'colecionaveis', regionId: 'vice-city' }
    expect(ids(filterActivities(activities, progress, f))).toEqual(['livre'])
  })

  it('somente favoritos', () => {
    expect(ids(filterActivities(activities, progress, { ...EMPTY_FILTERS, favoritesOnly: true }))).toEqual(['m1'])
  })

  it('atividade oculta por spoiler não aparece na busca por texto', () => {
    const f = { ...EMPTY_FILTERS, query: 'missao dois' }
    expect(filterActivities(activities, progress, f, (a) => a.id === 'm2')).toHaveLength(0)
  })

  it('ordena por capítulo e depois pela ordem no capítulo', () => {
    expect(ids(sortActivities(activities, chapters))).toEqual(['m1', 'compartilhada', 'm2', 'livre'])
  })
})
