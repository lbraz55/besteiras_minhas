/**
 * Pontos personalizados e posições de atividades marcadas por você.
 * Tudo isso é PROGRESSO PESSOAL: nunca é apagado ao atualizar o catálogo.
 */
import type { Activity, Position } from '../../types/catalog'
import type { CustomMarker, NormalizedPoint, UserPosition } from '../../types/map'
import type { GtaMapDatabase } from '../database/db'

function assertPoint({ x, y }: NormalizedPoint) {
  if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) throw new Error('Coordenadas fora do mapa (precisam estar entre 0 e 1)')
}

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export async function addCustomMarker(
  db: GtaMapDatabase,
  data: { name: string; note?: string } & NormalizedPoint,
): Promise<CustomMarker> {
  assertPoint(data)
  const name = data.name.trim()
  if (!name) throw new Error('Dê um nome ao ponto')
  const now = new Date().toISOString()
  const marker: CustomMarker = { id: newId(), name, note: data.note?.trim() ?? '', x: data.x, y: data.y, createdAt: now, updatedAt: now }
  await db.transaction('rw', [db.customMarkers, db.history], async () => {
    await db.customMarkers.add(marker)
    await db.history.add({ at: now, type: 'ponto_personalizado', to: name })
  })
  return marker
}

export async function updateCustomMarker(db: GtaMapDatabase, id: string, changes: { name?: string; note?: string }): Promise<void> {
  const current = await db.customMarkers.get(id)
  if (!current) throw new Error('Ponto não encontrado')
  const name = changes.name?.trim() ?? current.name
  if (!name) throw new Error('Dê um nome ao ponto')
  await db.customMarkers.put({ ...current, name, note: changes.note?.trim() ?? current.note, updatedAt: new Date().toISOString() })
}

export async function deleteCustomMarker(db: GtaMapDatabase, id: string): Promise<void> {
  await db.customMarkers.delete(id)
}

export async function setUserPosition(db: GtaMapDatabase, activityId: string, point: NormalizedPoint): Promise<void> {
  assertPoint(point)
  await db.transaction('rw', [db.activities, db.userPositions, db.history], async () => {
    if (!(await db.activities.get(activityId))) throw new Error(`Atividade inexistente: ${activityId}`)
    const now = new Date().toISOString()
    await db.userPositions.put({ activityId, x: point.x, y: point.y, updatedAt: now })
    await db.history.add({ at: now, type: 'posicao_definida', activityId })
  })
}

export async function removeUserPosition(db: GtaMapDatabase, activityId: string): Promise<void> {
  await db.userPositions.delete(activityId)
}

export interface EffectivePosition extends Position {
  /** De onde veio: do catálogo ou marcada por você. */
  origin: 'catalogo' | 'usuario'
}

/**
 * Posição usada no mapa: a sua (se você marcou) vale mais que a do catálogo,
 * porque é você quem está vendo o jogo. A sua é sempre "aproximada".
 */
export function effectivePosition(activity: Activity, userPositions: ReadonlyMap<string, UserPosition>): EffectivePosition | undefined {
  const mine = userPositions.get(activity.id)
  if (mine) return { x: mine.x, y: mine.y, accuracy: 'aproximada', origin: 'usuario' }
  if (activity.position) return { ...activity.position, origin: 'catalogo' }
  return undefined
}
