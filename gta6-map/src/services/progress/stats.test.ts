import { describe, expect, it } from 'vitest'
import { activity, smallCatalog } from '../../test/fixtures'
import type { ActivityProgress } from '../../types/progress'
import { EMPTY_CAMPAIGN } from './campaignService'
import { toProgressMap } from './progressCalc'
import {
  describeHistory,
  pendingReport,
  recentlyCompleted,
  regionsByPending,
  statsByCategory,
  statsByChapter,
  statsByRegion,
  suggestNext,
} from './stats'

const catalog = smallCatalog()
const p = (activityId: string, status: ActivityProgress['status'], completedAt?: string, favorite = false): ActivityProgress => ({
  activityId, status, favorite, note: '', updatedAt: '', completedAt,
})

describe('estatísticas por grupo', () => {
  const progress = toProgressMap([p('compartilhada', 'concluida', '2026-12-01')])

  it('por capítulo: atividade compartilhada conta nos dois capítulos', () => {
    const rows = statsByChapter(catalog.activities, catalog.chapters, progress)
    expect(rows[0].summary).toMatchObject({ total: 2, completed: 1 })
    expect(rows[1].summary).toMatchObject({ total: 2, completed: 1 })
  })

  it('por categoria soma o total do catálogo sem duplicar', () => {
    const rows = statsByCategory(catalog.activities, catalog.categories, progress)
    expect(rows.reduce((n, r) => n + r.summary.total, 0)).toBe(catalog.activities.length)
  })

  it('por região inclui "Sem região definida"', () => {
    const rows = statsByRegion(catalog.activities, catalog.regions, progress)
    expect(rows.map((r) => r.label)).toEqual(['Vice City', 'Sem região definida'])
    expect(regionsByPending(rows).map((r) => r.id)).toEqual(['vice-city'])
  })
})

describe('últimas concluídas', () => {
  it('ordena da mais recente para a mais antiga', () => {
    const list = [p('m1', 'concluida', '2026-12-01T10:00:00Z'), p('m2', 'concluida', '2026-12-03T10:00:00Z'), p('livre', 'pendente')]
    expect(recentlyCompleted(catalog.activities, list).map((r) => r.activity.id)).toEqual(['m2', 'm1'])
  })
})

describe('sugestões', () => {
  const activities = [
    activity({ id: 'a1', subcategoryId: 'principal', orderInChapter: 1 }),
    activity({ id: 'a2', subcategoryId: 'principal', orderInChapter: 2 }),
    activity({ id: 'a3', subcategoryId: 'principal', orderInChapter: 3, warnings: ['ponto sem volta'] }),
    activity({ id: 'opc', subcategoryId: 'secundaria' }),
    activity({ id: 'futura', chapterIds: ['ch2'], subcategoryId: 'principal', orderInChapter: 1 }),
  ]
  const campaign = { ...EMPTY_CAMPAIGN, currentChapterId: 'ch1' }

  it('sugere a próxima missão na ordem, depois avisos e opcionais', () => {
    const progress = toProgressMap([p('a1', 'concluida', '2026-12-01')])
    const s = suggestNext(activities, campaign, progress, () => false)
    expect(s.map((x) => x.activity.id)).toEqual(['a2', 'a3', 'opc'])
    expect(s[0].reason).toContain('#2')
  })

  it('nunca sugere atividade escondida por spoiler', () => {
    const progress = toProgressMap([p('futura', 'pendente', undefined, true)])
    const s = suggestNext(activities, campaign, progress, (a) => a.id === 'futura')
    expect(s.map((x) => x.activity.id)).not.toContain('futura')
  })

  it('sem capítulo atual, só favoritas', () => {
    const progress = toProgressMap([p('opc', 'pendente', undefined, true)])
    expect(suggestNext(activities, EMPTY_CAMPAIGN, progress, () => false).map((x) => x.activity.id)).toEqual(['opc'])
  })
})

describe('relatório de pendências', () => {
  it('avisa sobre capítulo marcado como concluído com pendências e catálogo incompleto', () => {
    const chapters = catalog.chapters.map((c) => (c.id === 'ch1' ? { ...c, expectedMainMissions: 5 } : c))
    const lines = pendingReport({
      activities: catalog.activities,
      chapters,
      regions: catalog.regions,
      campaign: { ...EMPTY_CAMPAIGN, completedChapterIds: ['ch1'] },
      progress: toProgressMap([]),
      unlockedOrder: 1,
    })
    expect(lines[0]).toContain('0 de 4')
    expect(lines.some((l) => l.includes('Capítulo 1 está marcado como concluído'))).toBe(true)
    expect(lines.some((l) => l.includes('Catálogo incompleto: o Capítulo 1'))).toBe(true)
    expect(lines.some((l) => l.includes('sem região') || l.includes('não têm região'))).toBe(true)
  })
})

describe('histórico legível', () => {
  it('descreve mudanças de status', () => {
    const text = describeHistory({ at: '', type: 'status_atividade', activityId: 'm1', from: 'pendente', to: 'concluida' }, () => 'Missão Um', (id) => id)
    expect(text).toBe('Missão Um: Pendente → Concluída')
  })
})
