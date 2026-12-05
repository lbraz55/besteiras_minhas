/**
 * Cálculos de progresso: funções PURAS (sem banco, sem tela), fáceis de testar.
 *
 * Regra anti-dupla-contagem: o progresso geral conta cada atividade UMA vez,
 * mesmo que ela esteja ligada a vários capítulos.
 */
import type { Activity } from '../../types/catalog'
import type { ActivityProgress, ActivityStatus } from '../../types/progress'

export interface ProgressSummary {
  total: number
  completed: number
  inProgress: number
  pending: number
  /** 0 a 100, arredondado para baixo (nunca mostra 100% antes da hora). */
  percent: number
}

export type ProgressMap = ReadonlyMap<string, ActivityProgress>

export function toProgressMap(list: readonly ActivityProgress[]): ProgressMap {
  return new Map(list.map((p) => [p.activityId, p]))
}

export function statusOf(progress: ProgressMap, activityId: string): ActivityStatus {
  return progress.get(activityId)?.status ?? 'pendente'
}

export function summarize(activities: readonly Activity[], progress: ProgressMap): ProgressSummary {
  const unique = new Map(activities.map((a) => [a.id, a]))
  let completed = 0
  let inProgress = 0
  for (const id of unique.keys()) {
    const status = statusOf(progress, id)
    if (status === 'concluida') completed++
    else if (status === 'em_andamento') inProgress++
  }
  const total = unique.size
  return {
    total,
    completed,
    inProgress,
    pending: total - completed - inProgress,
    percent: total === 0 ? 0 : Math.floor((completed / total) * 100),
  }
}

/** Atividades associadas a um capítulo. */
export function activitiesOfChapter(activities: readonly Activity[], chapterId: string): Activity[] {
  return activities.filter((a) => a.chapterIds.includes(chapterId))
}

/** Remove (ou não) os dados de demonstração, conforme a configuração. */
export function visibleActivities(activities: readonly Activity[], showDemo: boolean): Activity[] {
  return showDemo ? [...activities] : activities.filter((a) => a.verification !== 'demo')
}
