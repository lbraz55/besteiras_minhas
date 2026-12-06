/**
 * Decide quais atividades viram marcadores no mapa (função pura).
 */
import type { Activity } from '../../types/catalog'
import type { ActivityFilters } from '../catalog/filters'
import { filterActivities } from '../catalog/filters'
import { statusOf, type ProgressMap } from '../progress/progressCalc'
import type { EffectivePosition } from './markersService'

export interface MapFilters extends Omit<ActivityFilters, 'query'> {
  hideCompleted: boolean
  showCustom: boolean
}

export const DEFAULT_MAP_FILTERS: MapFilters = {
  categoryId: '',
  chapterId: '',
  regionId: '',
  status: '',
  favoritesOnly: false,
  hideCompleted: false,
  showCustom: true,
}

export interface PlacedActivity {
  activity: Activity
  position: EffectivePosition
}

export interface MapSelection {
  placed: PlacedActivity[]
  /** Atividades que passam nos filtros, mas ainda não têm posição no mapa. */
  withoutPosition: number
  /** Atividades escondidas pela proteção contra spoilers. */
  hiddenBySpoiler: number
}

export function selectMapActivities(
  activities: readonly Activity[],
  progress: ProgressMap,
  filters: MapFilters,
  positionOf: (a: Activity) => EffectivePosition | undefined,
  isHidden: (a: Activity) => boolean,
): MapSelection {
  const filtered = filterActivities(activities, progress, { ...filters, query: '' }).filter(
    (a) => !(filters.hideCompleted && statusOf(progress, a.id) === 'concluida'),
  )
  const placed: PlacedActivity[] = []
  let withoutPosition = 0
  let hiddenBySpoiler = 0
  for (const activity of filtered) {
    if (isHidden(activity)) {
      hiddenBySpoiler++
      continue
    }
    const position = positionOf(activity)
    if (position) placed.push({ activity, position })
    else withoutPosition++
  }
  return { placed, withoutPosition, hiddenBySpoiler }
}
