/**
 * Regras da campanha (capítulos).
 *
 * Regra principal: escolher o capítulo atual NÃO conclui os anteriores.
 * Concluir ou reabrir um capítulo é sempre uma ação explícita sua.
 */
import type { CampaignProgress } from '../../types/progress'
import type { GtaMapDatabase } from '../database/db'

export const EMPTY_CAMPAIGN: CampaignProgress = {
  id: 'campaign',
  currentChapterId: null,
  completedChapterIds: [],
  updatedAt: new Date(0).toISOString(),
}

export async function getCampaign(db: GtaMapDatabase): Promise<CampaignProgress> {
  return (await db.campaign.get('campaign')) ?? EMPTY_CAMPAIGN
}

async function assertChapterExists(db: GtaMapDatabase, chapterId: string) {
  if (!(await db.chapters.get(chapterId))) throw new Error(`Capítulo inexistente: ${chapterId}`)
}

/** Define o capítulo atual (ou null para limpar). Não mexe nos concluídos. */
export async function setCurrentChapter(db: GtaMapDatabase, chapterId: string | null): Promise<void> {
  await db.transaction('rw', [db.campaign, db.chapters, db.history], async () => {
    if (chapterId) await assertChapterExists(db, chapterId)
    const campaign = await getCampaign(db)
    if (campaign.currentChapterId === chapterId) return
    const now = new Date().toISOString()
    await db.campaign.put({ ...campaign, currentChapterId: chapterId, updatedAt: now })
    await db.history.add({
      at: now,
      type: 'capitulo_atual',
      chapterId: chapterId ?? undefined,
      from: campaign.currentChapterId ?? undefined,
      to: chapterId ?? undefined,
    })
  })
}

/** Marca (true) ou reabre (false) um capítulo. Só afeta o capítulo indicado. */
export async function setChapterCompleted(db: GtaMapDatabase, chapterId: string, completed: boolean): Promise<void> {
  await db.transaction('rw', [db.campaign, db.chapters, db.history], async () => {
    await assertChapterExists(db, chapterId)
    const campaign = await getCampaign(db)
    const isCompleted = campaign.completedChapterIds.includes(chapterId)
    if (isCompleted === completed) return
    const now = new Date().toISOString()
    const completedChapterIds = completed
      ? [...campaign.completedChapterIds, chapterId]
      : campaign.completedChapterIds.filter((id) => id !== chapterId)
    await db.campaign.put({ ...campaign, completedChapterIds, updatedAt: now })
    await db.history.add({ at: now, type: completed ? 'capitulo_concluido' : 'capitulo_reaberto', chapterId })
  })
}
