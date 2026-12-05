/**
 * Filtros combinados e ordenação de atividades (funções puras).
 */
import type { Activity, Chapter } from '../../types/catalog'
import type { ActivityStatus } from '../../types/progress'
import { statusOf, type ProgressMap } from '../progress/progressCalc'

export interface ActivityFilters {
  query: string
  categoryId: string // '' = todas
  chapterId: string // '' = todos
  regionId: string // '' = todas
  status: ActivityStatus | '' // '' = todos
  favoritesOnly: boolean
}

export const EMPTY_FILTERS: ActivityFilters = {
  query: '',
  categoryId: '',
  chapterId: '',
  regionId: '',
  status: '',
  favoritesOnly: false,
}

/** Minúsculas e sem acentos, para "missao" achar "Missão". */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

/**
 * Aplica todos os filtros ao mesmo tempo (E lógico).
 * `isHidden` indica atividades escondidas por spoiler: elas nunca aparecem
 * numa busca por texto, para o nome não "vazar".
 */
export function filterActivities(
  activities: readonly Activity[],
  progress: ProgressMap,
  filters: ActivityFilters,
  isHidden: (activity: Activity) => boolean = () => false,
): Activity[] {
  const query = normalizeText(filters.query)
  return activities.filter((activity) => {
    if (filters.categoryId && activity.categoryId !== filters.categoryId) return false
    if (filters.chapterId && !activity.chapterIds.includes(filters.chapterId)) return false
    if (filters.regionId && activity.regionId !== filters.regionId) return false
    if (filters.status && statusOf(progress, activity.id) !== filters.status) return false
    if (filters.favoritesOnly && !progress.get(activity.id)?.favorite) return false
    if (query) {
      if (isHidden(activity)) return false
      const haystack = normalizeText(`${activity.name} ${activity.description}`)
      if (!haystack.includes(query)) return false
    }
    return true
  })
}

/** Ordena por capítulo, depois pela ordem dentro do capítulo, depois por nome. */
export function sortActivities(activities: readonly Activity[], chapters: readonly Chapter[]): Activity[] {
  const orderOf = new Map(chapters.map((c) => [c.id, c.order]))
  const chapterOrder = (a: Activity) =>
    a.chapterIds.length ? Math.min(...a.chapterIds.map((id) => orderOf.get(id) ?? 99)) : 100
  return [...activities].sort(
    (a, b) =>
      chapterOrder(a) - chapterOrder(b) ||
      (a.orderInChapter ?? 999) - (b.orderInChapter ?? 999) ||
      a.name.localeCompare(b.name, 'pt-BR'),
  )
}
