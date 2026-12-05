import { GtaMapDatabase } from '../services/database/db'
import type { Activity, Catalog } from '../types/catalog'

let counter = 0
/** Banco novo e vazio para cada teste (nome único). */
export function freshDb(): GtaMapDatabase {
  counter += 1
  return new GtaMapDatabase(`test-${Date.now()}-${counter}`)
}

export function activity(partial: Partial<Activity> & Pick<Activity, 'id'>): Activity {
  return {
    name: partial.id,
    description: '',
    categoryId: 'missoes',
    chapterIds: ['ch1'],
    availability: { kind: 'exclusiva' },
    warnings: [],
    requirements: [],
    reward: '',
    instructions: '',
    tips: [],
    stealthTip: '',
    media: [],
    verification: 'em_verificacao',
    sourceIds: [],
    updatedAt: '2026-12-05',
    ...partial,
  }
}

/** Catálogo pequeno e controlado para os testes. */
export function smallCatalog(overrides: Partial<Catalog> = {}): Catalog {
  const chapter = (n: number) => ({
    id: `ch${n}`,
    order: n,
    title: `Chapter ${n}`,
    titlePt: `Capítulo ${n}`,
    summary: '',
    regionIds: [],
    notes: '',
    verification: 'confirmada' as const,
    sourceIds: [],
  })
  return {
    schemaVersion: 1,
    catalogVersion: 'v1',
    updatedAt: '2026-12-05',
    sources: [{ id: 'fonte', title: 'Fonte', url: 'https://example.com', publisher: 'Ex', accessedAt: '2026-12-05', official: false }],
    regions: [{ id: 'vice-city', name: 'Vice City', verification: 'confirmada', sourceIds: [] }],
    chapters: [1, 2, 3, 4, 5].map(chapter),
    categories: [
      { id: 'missoes', name: 'Missões', order: 1, subcategories: [{ id: 'principal', name: 'Principal' }] },
      { id: 'colecionaveis', name: 'Colecionáveis', order: 2, subcategories: [] },
    ],
    activities: [
      activity({ id: 'm1', name: 'Missão Um', chapterIds: ['ch1'], orderInChapter: 1 }),
      activity({ id: 'm2', name: 'Missão Dois', chapterIds: ['ch2'], orderInChapter: 1 }),
      activity({ id: 'compartilhada', name: 'Atividade em dois capítulos', chapterIds: ['ch1', 'ch2'], availability: { kind: 'a_partir_de', chapterId: 'ch1' } }),
      activity({ id: 'livre', name: 'Colecionável livre', categoryId: 'colecionaveis', chapterIds: [], availability: { kind: 'independente' }, regionId: 'vice-city' }),
    ],
    ...overrides,
  }
}
