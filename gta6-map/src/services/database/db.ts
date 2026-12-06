/**
 * Banco de dados local do navegador (IndexedDB), acessado pelo Dexie.
 *
 * O IndexedDB guarda os dados no próprio aparelho: eles continuam lá depois
 * de fechar e abrir o app, e funcionam sem internet.
 *
 * Tabelas do CATÁLOGO (podem ser substituídas por uma versão nova):
 *   sources, regions, chapters, categories, activities, meta
 * Tabelas PESSOAIS (nunca apagadas ao atualizar o catálogo):
 *   progress, campaign, history, settings, customMarkers, userPositions, catalogEdits
 */
import Dexie, { type EntityTable } from 'dexie'
import type { Activity, Category, Chapter, Region, Source } from '../../types/catalog'
import type { CatalogEdit, CustomMarker, UserPosition } from '../../types/map'
import type { ActivityProgress, CampaignProgress, HistoryEntry, UserSettings } from '../../types/progress'

/** Informações sobre o catálogo instalado (versão, data). */
export interface MetaEntry {
  key: string
  value: string
}

export class GtaMapDatabase extends Dexie {
  sources!: EntityTable<Source, 'id'>
  regions!: EntityTable<Region, 'id'>
  chapters!: EntityTable<Chapter, 'id'>
  categories!: EntityTable<Category, 'id'>
  activities!: EntityTable<Activity, 'id'>
  meta!: EntityTable<MetaEntry, 'key'>

  progress!: EntityTable<ActivityProgress, 'activityId'>
  campaign!: EntityTable<CampaignProgress, 'id'>
  history!: EntityTable<HistoryEntry, 'id'>
  settings!: EntityTable<UserSettings, 'id'>
  customMarkers!: EntityTable<CustomMarker, 'id'>
  userPositions!: EntityTable<UserPosition, 'activityId'>
  catalogEdits!: EntityTable<CatalogEdit, 'activityId'>

  constructor(name = 'gta6-map') {
    super(name)

    // Versão 1 do esquema. A primeira chave de cada tabela é a chave primária;
    // as demais são índices (campos usados em buscas). "*" = índice de lista.
    //
    // MIGRAÇÕES: para mudar o esquema no futuro, NÃO altere esta linha.
    // Adicione this.version(2).stores({...}).upgrade(...) logo abaixo.
    this.version(1).stores({
      sources: 'id',
      regions: 'id',
      chapters: 'id, order',
      categories: 'id, order',
      activities: 'id, categoryId, regionId, *chapterIds, verification',
      meta: 'key',
      progress: 'activityId, status, favorite',
      campaign: 'id',
      history: '++id, at, type',
      settings: 'id',
    })

    // Versão 2 (Fase 4): pontos personalizados e posições marcadas por você.
    // O Dexie só adiciona as tabelas novas; os dados da versão 1 continuam intactos.
    this.version(2).stores({
      customMarkers: 'id, createdAt',
      userPositions: 'activityId',
    })

    // Versão 3: correções feitas no editor do catálogo.
    this.version(3).stores({
      catalogEdits: 'activityId',
    })
  }
}

/** Instância única usada pelo app. */
export const db = new GtaMapDatabase()
