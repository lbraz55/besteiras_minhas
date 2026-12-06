/**
 * Status, favoritos e anotações das atividades.
 * Cada alteração é salva na hora (salvamento automático).
 */
import type { ActivityProgress, ActivityStatus } from '../../types/progress'
import type { GtaMapDatabase } from '../database/db'

function emptyProgress(activityId: string): ActivityProgress {
  return { activityId, status: 'pendente', favorite: false, note: '', updatedAt: new Date().toISOString() }
}

async function current(db: GtaMapDatabase, activityId: string): Promise<ActivityProgress> {
  if (!(await db.activities.get(activityId))) throw new Error(`Atividade inexistente: ${activityId}`)
  return (await db.progress.get(activityId)) ?? emptyProgress(activityId)
}

export async function setActivityStatus(db: GtaMapDatabase, activityId: string, status: ActivityStatus): Promise<void> {
  await db.transaction('rw', [db.activities, db.progress, db.history], async () => {
    const progress = await current(db, activityId)
    if (progress.status === status) return
    const now = new Date().toISOString()
    await db.progress.put({
      ...progress,
      status,
      updatedAt: now,
      completedAt: status === 'concluida' ? now : undefined,
    })
    await db.history.add({ at: now, type: 'status_atividade', activityId, from: progress.status, to: status })
  })
}

export async function toggleFavorite(db: GtaMapDatabase, activityId: string): Promise<void> {
  await db.transaction('rw', [db.activities, db.progress, db.history], async () => {
    const progress = await current(db, activityId)
    const now = new Date().toISOString()
    await db.progress.put({ ...progress, favorite: !progress.favorite, updatedAt: now })
    await db.history.add({ at: now, type: 'favorito', activityId, to: String(!progress.favorite) })
  })
}

export async function setActivityNote(db: GtaMapDatabase, activityId: string, note: string): Promise<void> {
  await db.transaction('rw', [db.activities, db.progress], async () => {
    const progress = await current(db, activityId)
    if (progress.note === note) return
    await db.progress.put({ ...progress, note, updatedAt: new Date().toISOString() })
  })
}

/** Status que corresponde a um contador: 0 = pendente, abaixo da meta = em andamento, meta atingida = concluída. */
export function statusForCount(count: number, required: number): ActivityStatus {
  if (count <= 0) return 'pendente'
  return count >= required ? 'concluida' : 'em_andamento'
}

/**
 * Atualiza o contador de uma atividade com meta numérica e ajusta o status.
 * Números negativos viram 0; não há limite máximo (o jogo pode ter mais itens que as fontes dizem).
 */
export async function setActivityCount(db: GtaMapDatabase, activityId: string, value: number): Promise<void> {
  await db.transaction('rw', [db.activities, db.progress, db.history], async () => {
    const activity = await db.activities.get(activityId)
    if (!activity) throw new Error(`Atividade inexistente: ${activityId}`)
    if (!activity.completion) throw new Error('Esta atividade não tem meta numérica')
    const count = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0))
    const progress = (await db.progress.get(activityId)) ?? emptyProgress(activityId)
    const status = statusForCount(count, activity.completion.required)
    const now = new Date().toISOString()
    await db.progress.put({
      ...progress,
      count,
      status,
      updatedAt: now,
      completedAt: status === 'concluida' ? (progress.completedAt ?? now) : undefined,
    })
    if (status !== progress.status) {
      await db.history.add({ at: now, type: 'status_atividade', activityId, from: progress.status, to: status })
    }
  })
}
