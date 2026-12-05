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
