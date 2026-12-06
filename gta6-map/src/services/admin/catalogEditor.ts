/**
 * Editor do catálogo (painel administrativo local).
 *
 * As correções ficam no aparelho (tabela catalogEdits) e já valem no app.
 * "Exportar catálogo" gera um catalog.json completo e validado, juntando:
 * catálogo instalado + suas correções + posições que você marcou no mapa.
 * Esse arquivo substitui src/data/catalog/catalog.json num commit — é o commit
 * no GitHub que protege o catálogo oficial, não uma senha no navegador.
 */
import type { Activity, Catalog } from '../../types/catalog'
import { CATALOG_SCHEMA_VERSION } from '../../types/catalogVersion'
import type { CatalogEdit, UserPosition } from '../../types/map'
import type { GtaMapDatabase } from '../database/db'

export function applyEdit(activity: Activity, edit: CatalogEdit | undefined): Activity {
  if (!edit) return activity
  const c = edit.changes
  return {
    ...activity,
    ...Object.fromEntries(Object.entries(c).filter(([, v]) => v !== undefined)),
    updatedAt: edit.updatedAt.slice(0, 10),
  } as Activity
}

export async function saveCatalogEdit(db: GtaMapDatabase, activityId: string, changes: CatalogEdit['changes']): Promise<void> {
  if (!(await db.activities.get(activityId))) throw new Error(`Atividade inexistente: ${activityId}`)
  if (changes.name !== undefined && !changes.name.trim()) throw new Error('O nome não pode ficar vazio')
  await db.catalogEdits.put({ activityId, changes, updatedAt: new Date().toISOString() })
}

export async function discardCatalogEdit(db: GtaMapDatabase, activityId: string): Promise<void> {
  await db.catalogEdits.delete(activityId)
}

/** Monta o catálogo atualizado. Posições marcadas por você entram como "aproximada". */
export function buildCatalog(
  base: Omit<Catalog, 'activities' | 'schemaVersion' | 'catalogVersion' | 'updatedAt'> & { catalogVersion: string },
  activities: Activity[],
  edits: CatalogEdit[],
  positions: UserPosition[],
  today = new Date().toISOString().slice(0, 10),
): Catalog {
  const editById = new Map(edits.map((e) => [e.activityId, e]))
  const posById = new Map(positions.map((p) => [p.activityId, p]))
  return {
    schemaVersion: CATALOG_SCHEMA_VERSION,
    catalogVersion: `${today.replaceAll('-', '.')}-editor`,
    updatedAt: today,
    sources: base.sources,
    regions: base.regions,
    chapters: base.chapters,
    categories: base.categories,
    activities: activities.map((a) => {
      let out = applyEdit(a, editById.get(a.id))
      const p = posById.get(a.id)
      if (p) out = { ...out, position: { x: p.x, y: p.y, accuracy: 'aproximada' }, updatedAt: p.updatedAt.slice(0, 10) }
      return out
    }),
  }
}

export async function exportCatalog(db: GtaMapDatabase): Promise<Catalog> {
  const [sources, regions, chapters, categories, activities, edits, positions, version] = await Promise.all([
    db.sources.toArray(),
    db.regions.toArray(),
    db.chapters.orderBy('order').toArray(),
    db.categories.orderBy('order').toArray(),
    db.activities.toArray(),
    db.catalogEdits.toArray(),
    db.userPositions.toArray(),
    db.meta.get('catalogVersion'),
  ])
  const catalog = buildCatalog({ sources, regions, chapters, categories, catalogVersion: version?.value ?? '' }, activities, edits, positions)
  // Confere com o mesmo validador do app antes de entregar o arquivo.
  const { parseCatalog } = await import('../catalog/catalogService')
  return parseCatalog(catalog)
}
