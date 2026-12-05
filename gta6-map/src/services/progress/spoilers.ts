/**
 * Proteção contra spoilers.
 *
 * "Capítulo liberado" = o maior entre o capítulo atual e os capítulos que
 * você marcou como concluídos. Se nada foi escolhido, só o Capítulo 1 está liberado.
 * Com a proteção ligada, atividades de capítulos depois do liberado ficam ocultas.
 */
import type { Activity, Chapter } from '../../types/catalog'
import type { CampaignProgress } from '../../types/progress'

export function unlockedChapterOrder(chapters: readonly Chapter[], campaign: CampaignProgress): number {
  const orderOf = new Map(chapters.map((c) => [c.id, c.order]))
  const orders = [campaign.currentChapterId, ...campaign.completedChapterIds]
    .map((id) => (id ? orderOf.get(id) : undefined))
    .filter((order): order is number => order !== undefined)
  return Math.max(1, ...orders)
}

/** Ordem do primeiro capítulo em que a atividade aparece (undefined = independente). */
export function firstChapterOrder(activity: Activity, chapters: readonly Chapter[]): number | undefined {
  const orderOf = new Map(chapters.map((c) => [c.id, c.order]))
  const ids =
    activity.availability.kind === 'a_partir_de' ? [activity.availability.chapterId] : activity.chapterIds
  const orders = ids.map((id) => orderOf.get(id)).filter((o): o is number => o !== undefined)
  return orders.length ? Math.min(...orders) : undefined
}

export function isActivitySpoiler(
  activity: Activity,
  chapters: readonly Chapter[],
  unlockedOrder: number,
  protectionOn: boolean,
): boolean {
  if (!protectionOn) return false
  const first = firstChapterOrder(activity, chapters)
  return first !== undefined && first > unlockedOrder
}

export function isChapterSpoiler(chapter: Chapter, unlockedOrder: number, protectionOn: boolean): boolean {
  return protectionOn && chapter.order > unlockedOrder
}
