/**
 * Hook que entrega à tela tudo o que ela precisa do banco local, já pronto.
 * O useLiveQuery do Dexie atualiza a tela sozinho quando os dados mudam
 * (ex.: marcar uma atividade como concluída atualiza todas as páginas).
 */
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { applyEdit } from '../services/admin/catalogEditor'
import { db } from '../services/database/db'
import { effectivePosition, type EffectivePosition } from '../services/map/markersService'
import { EMPTY_CAMPAIGN } from '../services/progress/campaignService'
import { toProgressMap, visibleActivities, type ProgressMap } from '../services/progress/progressCalc'
import { isActivitySpoiler, isChapterSpoiler, unlockedChapterOrder } from '../services/progress/spoilers'
import { getSettings } from '../services/settings/settingsService'
import type { Activity, Category, Chapter, Region, Source } from '../types/catalog'
import type { CatalogEdit, CustomMarker, UserPosition } from '../types/map'
import type { CampaignProgress, UserSettings } from '../types/progress'

export interface AppData {
  chapters: Chapter[]
  categories: Category[]
  regions: Region[]
  sources: Source[]
  /** Todas as atividades do catálogo (inclusive demonstração). */
  allActivities: Activity[]
  /** Atividades visíveis conforme a configuração "mostrar demonstração". */
  activities: Activity[]
  progress: ProgressMap
  campaign: CampaignProgress
  settings: UserSettings
  catalogVersion: string
  unlockedOrder: number
  isActivityHidden: (activity: Activity) => boolean
  isChapterHidden: (chapter: Chapter) => boolean
  chapterById: ReadonlyMap<string, Chapter>
  categoryById: ReadonlyMap<string, Category>
  regionById: ReadonlyMap<string, Region>
  customMarkers: CustomMarker[]
  userPositions: ReadonlyMap<string, UserPosition>
  /** Correções feitas no editor do catálogo (já aplicadas em allActivities/activities). */
  catalogEdits: ReadonlyMap<string, CatalogEdit>
  /** Posição usada no mapa (sua ou do catálogo), ou undefined se não houver. */
  positionOf: (activity: Activity) => EffectivePosition | undefined
}

/** Retorna undefined enquanto carrega. */
export function useAppData(): AppData | undefined {
  const raw = useLiveQuery(async () => {
    const [chapters, categories, regions, sources, allActivities, progressList, campaign, settings, version, customMarkers, userPositions, catalogEdits] =
      await Promise.all([
        db.chapters.orderBy('order').toArray(),
        db.categories.orderBy('order').toArray(),
        db.regions.toArray(),
        db.sources.toArray(),
        db.activities.toArray(),
        db.progress.toArray(),
        db.campaign.get('campaign'),
        getSettings(db),
        db.meta.get('catalogVersion'),
        db.customMarkers.orderBy('createdAt').toArray(),
        db.userPositions.toArray(),
        db.catalogEdits.toArray(),
      ])
    return { chapters, categories, regions, sources, allActivities, progressList, campaign, settings, version, customMarkers, userPositions, catalogEdits }
  })

  return useMemo(() => {
    if (!raw) return undefined
    const campaign = raw.campaign ?? EMPTY_CAMPAIGN
    const unlockedOrder = unlockedChapterOrder(raw.chapters, campaign)
    const protectionOn = raw.settings.spoilerProtection
    const userPositions = new Map(raw.userPositions.map((p) => [p.activityId, p]))
    const catalogEdits = new Map(raw.catalogEdits.map((e) => [e.activityId, e]))
    const allActivities = raw.allActivities.map((a) => applyEdit(a, catalogEdits.get(a.id)))
    return {
      chapters: raw.chapters,
      categories: raw.categories,
      regions: raw.regions,
      sources: raw.sources,
      allActivities,
      activities: visibleActivities(allActivities, raw.settings.showDemo),
      progress: toProgressMap(raw.progressList),
      campaign,
      settings: raw.settings,
      catalogVersion: raw.version?.value ?? '',
      unlockedOrder,
      isActivityHidden: (a) => isActivitySpoiler(a, raw.chapters, unlockedOrder, protectionOn),
      isChapterHidden: (c) => isChapterSpoiler(c, unlockedOrder, protectionOn),
      chapterById: new Map(raw.chapters.map((c) => [c.id, c])),
      categoryById: new Map(raw.categories.map((c) => [c.id, c])),
      regionById: new Map(raw.regions.map((r) => [r.id, r])),
      customMarkers: raw.customMarkers,
      userPositions,
      catalogEdits,
      positionOf: (a) => effectivePosition(a, userPositions),
    }
  }, [raw])
}
