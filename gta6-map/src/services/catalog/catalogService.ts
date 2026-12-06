/**
 * Instala/atualiza o catálogo no banco local SEM tocar no progresso pessoal.
 */
import { catalogSchema, type Catalog } from '../../types/catalog'
import type { GtaMapDatabase } from '../database/db'

export class CatalogValidationError extends Error {
  readonly issues: string[]
  constructor(issues: string[]) {
    super(`Catálogo inválido:\n- ${issues.join('\n- ')}`)
    this.name = 'CatalogValidationError'
    this.issues = issues
  }
}

/**
 * Confere o formato (zod) e a integridade referencial: todo ID citado
 * (capítulo, categoria, subcategoria, região, fonte) precisa existir,
 * e nenhum ID pode se repetir.
 */
export function parseCatalog(raw: unknown): Catalog {
  const result = catalogSchema.safeParse(raw)
  if (!result.success) {
    throw new CatalogValidationError(
      result.error.issues.map((issue) => `${issue.path.join('.') || '(raiz)'}: ${issue.message}`),
    )
  }
  const catalog = result.data
  const issues: string[] = []

  const ids = (list: { id: string }[], label: string) => {
    const set = new Set<string>()
    for (const item of list) {
      if (set.has(item.id)) issues.push(`${label} com ID repetido: "${item.id}"`)
      set.add(item.id)
    }
    return set
  }
  const sourceIds = ids(catalog.sources, 'Fonte')
  const regionIds = ids(catalog.regions, 'Região')
  const chapterIds = ids(catalog.chapters, 'Capítulo')
  const categoryIds = ids(catalog.categories, 'Categoria')
  ids(catalog.activities, 'Atividade')

  const checkSources = (owner: string, list: string[]) => {
    for (const id of list) if (!sourceIds.has(id)) issues.push(`${owner}: fonte inexistente "${id}"`)
  }

  for (const region of catalog.regions) checkSources(`Região ${region.id}`, region.sourceIds)
  for (const chapter of catalog.chapters) {
    checkSources(`Capítulo ${chapter.id}`, chapter.sourceIds)
    for (const id of chapter.regionIds) if (!regionIds.has(id)) issues.push(`Capítulo ${chapter.id}: região inexistente "${id}"`)
  }

  for (const activity of catalog.activities) {
    const owner = `Atividade ${activity.id}`
    checkSources(owner, activity.sourceIds)
    const category = catalog.categories.find((c) => c.id === activity.categoryId)
    if (!categoryIds.has(activity.categoryId) || !category) {
      issues.push(`${owner}: categoria inexistente "${activity.categoryId}"`)
    } else if (activity.subcategoryId && !category.subcategories.some((s) => s.id === activity.subcategoryId)) {
      issues.push(`${owner}: subcategoria "${activity.subcategoryId}" não pertence a "${category.id}"`)
    }
    for (const id of activity.chapterIds) if (!chapterIds.has(id)) issues.push(`${owner}: capítulo inexistente "${id}"`)
    if (activity.availability.kind === 'a_partir_de' && !chapterIds.has(activity.availability.chapterId)) {
      issues.push(`${owner}: capítulo de liberação inexistente "${activity.availability.chapterId}"`)
    }
    if (activity.availability.kind === 'exclusiva' && activity.chapterIds.length === 0) {
      issues.push(`${owner}: atividade exclusiva precisa de pelo menos um capítulo`)
    }
    if (activity.regionId && !regionIds.has(activity.regionId)) issues.push(`${owner}: região inexistente "${activity.regionId}"`)
  }

  if (issues.length > 0) throw new CatalogValidationError(issues)
  return catalog
}

export interface InstallResult {
  /** true se o catálogo foi gravado; false se a mesma versão já estava instalada. */
  installed: boolean
  catalogVersion: string
  /** Registros de progresso cujo activityId não existe mais no catálogo novo. */
  orphanProgressIds: string[]
}

/**
 * Grava o catálogo no banco, em uma única transação (ou tudo, ou nada).
 * Apenas as tabelas do catálogo são trocadas; progresso, campanha,
 * histórico e configurações ficam intactos.
 */
export async function installCatalog(
  db: GtaMapDatabase,
  raw: unknown,
  options: { force?: boolean } = {},
): Promise<InstallResult> {
  const catalog = parseCatalog(raw)

  return db.transaction(
    'rw',
    [db.sources, db.regions, db.chapters, db.categories, db.activities, db.meta, db.progress, db.history],
    async () => {
      const current = await db.meta.get('catalogVersion')
      const activityIds = new Set(catalog.activities.map((a) => a.id))
      const orphanProgressIds = (await db.progress.toCollection().primaryKeys()).filter((id) => !activityIds.has(id))

      if (!options.force && current?.value === catalog.catalogVersion) {
        return { installed: false, catalogVersion: catalog.catalogVersion, orphanProgressIds }
      }

      await Promise.all([
        db.sources.clear(),
        db.regions.clear(),
        db.chapters.clear(),
        db.categories.clear(),
        db.activities.clear(),
      ])
      await db.sources.bulkPut(catalog.sources)
      await db.regions.bulkPut(catalog.regions)
      await db.chapters.bulkPut(catalog.chapters)
      await db.categories.bulkPut(catalog.categories)
      await db.activities.bulkPut(catalog.activities)
      await db.meta.bulkPut([
        { key: 'catalogVersion', value: catalog.catalogVersion },
        { key: 'catalogUpdatedAt', value: catalog.updatedAt },
      ])
      await db.history.add({
        at: new Date().toISOString(),
        type: 'catalogo_atualizado',
        from: current?.value,
        to: catalog.catalogVersion,
      })
      return { installed: true, catalogVersion: catalog.catalogVersion, orphanProgressIds }
    },
  )
}
