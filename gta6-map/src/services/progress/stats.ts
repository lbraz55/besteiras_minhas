/**
 * Estatísticas, sugestões e relatório de pendências (funções puras).
 * Tudo é calculado a partir do catálogo e do seu progresso: nada é inventado.
 */
import type { Activity, Category, Chapter, Region } from '../../types/catalog'
import type { ActivityProgress, CampaignProgress, HistoryEntry } from '../../types/progress'
import { STATUS_LABEL, type ActivityStatus } from '../../types/progress'
import { activitiesOfChapter, statusOf, summarize, type ProgressMap, type ProgressSummary } from './progressCalc'

export interface GroupRow {
  id: string
  label: string
  summary: ProgressSummary
}

export const NO_REGION = 'sem-regiao'

export function statsByChapter(activities: readonly Activity[], chapters: readonly Chapter[], progress: ProgressMap): GroupRow[] {
  return chapters.map((c) => ({
    id: c.id,
    label: `${c.order}. ${c.title}`,
    summary: summarize(activitiesOfChapter(activities, c.id), progress),
  }))
}

export function statsByCategory(activities: readonly Activity[], categories: readonly Category[], progress: ProgressMap): GroupRow[] {
  return categories.map((c) => ({
    id: c.id,
    label: c.name,
    summary: summarize(activities.filter((a) => a.categoryId === c.id), progress),
  }))
}

/** Por região, com uma linha "Sem região definida" quando houver atividades sem região. */
export function statsByRegion(activities: readonly Activity[], regions: readonly Region[], progress: ProgressMap): GroupRow[] {
  const rows = regions.map((r) => ({
    id: r.id,
    label: r.name,
    summary: summarize(activities.filter((a) => a.regionId === r.id), progress),
  }))
  const without = activities.filter((a) => !a.regionId || !regions.some((r) => r.id === a.regionId))
  if (without.length) rows.push({ id: NO_REGION, label: 'Sem região definida', summary: summarize(without, progress) })
  return rows
}

/** Regiões (com região definida) ordenadas pela quantidade de pendências. */
export function regionsByPending(rows: readonly GroupRow[]): GroupRow[] {
  return rows
    .filter((r) => r.id !== NO_REGION && r.summary.total - r.summary.completed > 0)
    .sort((a, b) => b.summary.total - b.summary.completed - (a.summary.total - a.summary.completed))
}

export function recentlyCompleted(
  activities: readonly Activity[],
  progressList: readonly ActivityProgress[],
  limit = 5,
): { activity: Activity; completedAt: string }[] {
  const byId = new Map(activities.map((a) => [a.id, a]))
  return progressList
    .filter((p) => p.status === 'concluida' && p.completedAt && byId.has(p.activityId))
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
    .slice(0, limit)
    .map((p) => ({ activity: byId.get(p.activityId)!, completedAt: p.completedAt! }))
}

export interface Suggestion {
  activity: Activity
  reason: string
}

/**
 * Sugestões de próximas atividades, só com base nos dados:
 * 1. missões principais pendentes do capítulo atual, na ordem conhecida;
 * 2. atividades do capítulo atual com aviso (ex.: ponto sem volta);
 * 3. opcionais pendentes do capítulo atual;
 * 4. favoritas pendentes (sem spoiler).
 */
export function suggestNext(
  activities: readonly Activity[],
  campaign: CampaignProgress,
  progress: ProgressMap,
  isHidden: (a: Activity) => boolean,
  limit = 5,
): Suggestion[] {
  const out: Suggestion[] = []
  const seen = new Set<string>()
  const add = (activity: Activity, reason: string) => {
    if (out.length >= limit || seen.has(activity.id) || isHidden(activity)) return
    if (statusOf(progress, activity.id) === 'concluida') return
    seen.add(activity.id)
    out.push({ activity, reason })
  }
  const byOrder = (a: Activity, b: Activity) => (a.orderInChapter ?? 999) - (b.orderInChapter ?? 999) || a.name.localeCompare(b.name)

  if (campaign.currentChapterId) {
    const inChapter = activitiesOfChapter(activities, campaign.currentChapterId)
    const main = inChapter.filter((a) => a.subcategoryId === 'principal').sort(byOrder)
    for (const a of main.filter((m) => statusOf(progress, m.id) === 'em_andamento')) add(a, 'Em andamento no capítulo atual')
    const nextMain = main.find((m) => statusOf(progress, m.id) === 'pendente')
    if (nextMain) add(nextMain, nextMain.orderInChapter ? `Próxima missão principal (#${nextMain.orderInChapter})` : 'Missão principal pendente do capítulo atual')
    for (const a of inChapter.filter((x) => x.warnings.length > 0).sort(byOrder)) add(a, 'Tem aviso para os 100% — leia antes de avançar')
    for (const a of inChapter.filter((x) => x.subcategoryId === 'secundaria').sort(byOrder)) add(a, 'Opcional do capítulo atual')
  }
  for (const a of activities.filter((x) => progress.get(x.id)?.favorite)) add(a, 'Favorita pendente')
  return out
}

export interface ReportInput {
  activities: readonly Activity[]
  chapters: readonly Chapter[]
  regions: readonly Region[]
  campaign: CampaignProgress
  progress: ProgressMap
  unlockedOrder: number
}

/** Relatório textual de pendências, com recomendações tiradas dos próprios dados. */
export function pendingReport(input: ReportInput): string[] {
  const { activities, chapters, regions, campaign, progress, unlockedOrder } = input
  const lines: string[] = []
  const total = summarize(activities, progress)
  lines.push(
    `Você concluiu ${total.completed} de ${total.total} atividades cadastradas (${total.percent}%). ` +
      `${total.inProgress} em andamento e ${total.pending} pendentes.`,
  )

  for (const chapter of chapters) {
    const s = summarize(activitiesOfChapter(activities, chapter.id), progress)
    const left = s.total - s.completed
    if (campaign.completedChapterIds.includes(chapter.id) && left > 0) {
      lines.push(
        `O Capítulo ${chapter.order} está marcado como concluído, mas ainda tem ${left} atividade(s) não concluída(s) no app. ` +
          'Confira se foram feitas no jogo e marque-as, ou reabra o capítulo.',
      )
    } else if (chapter.order <= unlockedOrder && left > 0 && chapter.id === campaign.currentChapterId) {
      lines.push(`Capítulo atual (${chapter.order}): faltam ${left} de ${s.total} atividades.`)
    }
  }

  const warned = activities.filter(
    (a) => a.warnings.length > 0 && statusOf(progress, a.id) !== 'concluida' && chapterOrderOf(a, chapters) <= unlockedOrder,
  )
  if (warned.length) {
    lines.push(`${warned.length} atividade(s) liberada(s) com aviso para os 100% ainda não concluída(s): leia os avisos antes de avançar na história.`)
  }

  const missable = activities.filter((a) => a.missable === true && statusOf(progress, a.id) !== 'concluida')
  if (missable.length) lines.push(`${missable.length} atividade(s) marcada(s) como perdível(is) ainda pendente(s).`)

  const regionRows = statsByRegion(activities, regions, progress)
  const top = regionsByPending(regionRows)[0]
  const noRegion = regionRows.find((r) => r.id === NO_REGION)
  if (top) lines.push(`Região com mais pendências: ${top.label} (${top.summary.total - top.summary.completed}).`)
  if (noRegion) {
    lines.push(
      `${noRegion.summary.total} atividade(s) ainda não têm região definida no catálogo, então o ranking por região está incompleto.`,
    )
  }

  for (const chapter of chapters) {
    const registered = activitiesOfChapter(activities, chapter.id).filter((a) => a.subcategoryId === 'principal').length
    if (chapter.expectedMainMissions !== undefined && registered < chapter.expectedMainMissions) {
      lines.push(
        `Catálogo incompleto: o Capítulo ${chapter.order} tem ${registered} de ${chapter.expectedMainMissions} missões principais cadastradas. ` +
          'Os 100% do app não cobrem as que faltam.',
      )
    }
  }

  const unverified = activities.filter((a) => a.verification === 'em_verificacao' || a.verification === 'nao_confirmada').length
  if (unverified) lines.push(`${unverified} atividade(s) ainda não foram confirmadas no jogo.`)
  return lines
}

function chapterOrderOf(activity: Activity, chapters: readonly Chapter[]): number {
  const orders = activity.chapterIds.map((id) => chapters.find((c) => c.id === id)?.order ?? 0)
  return orders.length ? Math.min(...orders) : 0
}

/** Frase legível para um registro do histórico. */
export function describeHistory(
  entry: HistoryEntry,
  nameOf: (activityId: string) => string,
  chapterLabel: (chapterId: string) => string,
): string {
  const status = (v?: string) => (v && v in STATUS_LABEL ? STATUS_LABEL[v as ActivityStatus] : (v ?? '—'))
  switch (entry.type) {
    case 'status_atividade':
      return `${nameOf(entry.activityId ?? '')}: ${status(entry.from)} → ${status(entry.to)}`
    case 'favorito':
      return `${nameOf(entry.activityId ?? '')}: ${entry.to === 'true' ? 'adicionada aos' : 'removida dos'} favoritos`
    case 'capitulo_atual':
      return entry.to ? `Capítulo atual: ${chapterLabel(entry.to)}` : 'Capítulo atual removido'
    case 'capitulo_concluido':
      return `${chapterLabel(entry.chapterId ?? '')} marcado como concluído`
    case 'capitulo_reaberto':
      return `${chapterLabel(entry.chapterId ?? '')} reaberto`
    case 'catalogo_atualizado':
      return `Catálogo atualizado para a versão ${entry.to ?? '?'}`
    case 'posicao_definida':
      return `${nameOf(entry.activityId ?? '')}: posição marcada no mapa`
    case 'ponto_personalizado':
      return `Ponto personalizado criado: ${entry.to ?? ''}`
  }
}
