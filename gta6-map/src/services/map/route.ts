/**
 * Rota de 100%: ordena as atividades pendentes de uma região por proximidade.
 *
 * Regras (só com dados existentes, nada inventado):
 * - entram só atividades pendentes ou em andamento, com posição no mapa,
 *   da região escolhida, sem spoiler e já liberadas pela campanha;
 * - as que podem ser perdidas (missable) ou têm aviso para os 100% vêm primeiro;
 * - o resto segue o "vizinho mais próximo": de cada ponto, vai para o mais perto.
 * Não mostramos distâncias nem tempos: o mapa do pôster não tem escala de jogo confiável.
 */
import type { Activity, Chapter } from '../../types/catalog'
import type { NormalizedPoint } from '../../types/map'
import { statusOf, type ProgressMap } from '../progress/progressCalc'
import { firstChapterOrder } from '../progress/spoilers'
import type { EffectivePosition } from './markersService'

export interface RouteStop {
  activity: Activity
  position: EffectivePosition
  /** true quando entrou no grupo prioritário (pode ser perdida / tem aviso). */
  priority: boolean
}

export interface RouteResult {
  stops: RouteStop[]
  /** Pendentes na região, mas sem posição no mapa (não entram na rota). */
  withoutPosition: number
  /** Pendentes na região que ainda não foram liberadas pela campanha ou estão ocultas por spoiler. */
  locked: number
}

export interface RouteInput {
  activities: readonly Activity[]
  chapters: readonly Chapter[]
  progress: ProgressMap
  regionId: string
  unlockedOrder: number
  start: NormalizedPoint
  positionOf: (a: Activity) => EffectivePosition | undefined
  isHidden: (a: Activity) => boolean
  /** Categorias a incluir (vazio = todas). */
  categoryIds?: readonly string[]
}

const dist2 = (a: NormalizedPoint, b: NormalizedPoint) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

/** Vizinho mais próximo a partir de `start`. Em empate, mantém a ordem de entrada (determinístico). */
export function nearestNeighbor<T extends { position: NormalizedPoint }>(items: readonly T[], start: NormalizedPoint): T[] {
  const left = [...items]
  const out: T[] = []
  let here = start
  while (left.length) {
    let best = 0
    for (let i = 1; i < left.length; i++) if (dist2(here, left[i].position) < dist2(here, left[best].position)) best = i
    const [next] = left.splice(best, 1)
    out.push(next)
    here = next.position
  }
  return out
}

export function planRoute(input: RouteInput): RouteResult {
  const { activities, chapters, progress, regionId, unlockedOrder, start, positionOf, isHidden, categoryIds } = input
  let withoutPosition = 0
  let locked = 0
  const candidates: RouteStop[] = []
  for (const a of activities) {
    if (a.regionId !== regionId) continue
    if (categoryIds?.length && !categoryIds.includes(a.categoryId)) continue
    if (statusOf(progress, a.id) === 'concluida') continue
    const first = firstChapterOrder(a, chapters)
    if (isHidden(a) || (first !== undefined && first > unlockedOrder)) {
      locked++
      continue
    }
    const position = positionOf(a)
    if (!position) {
      withoutPosition++
      continue
    }
    candidates.push({ activity: a, position, priority: a.missable === true || a.warnings.length > 0 })
  }
  const urgent = nearestNeighbor(candidates.filter((c) => c.priority), start)
  const rest = nearestNeighbor(
    candidates.filter((c) => !c.priority),
    urgent.length ? urgent[urgent.length - 1].position : start,
  )
  return { stops: [...urgent, ...rest], withoutPosition, locked }
}
