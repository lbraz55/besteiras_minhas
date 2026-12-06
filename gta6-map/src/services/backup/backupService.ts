/**
 * Backup do PROGRESSO PESSOAL em JSON (exportar / importar).
 *
 * O catálogo NÃO vai no backup: ele vem junto com o app. O backup guarda só o
 * que é seu: progresso, campanha, histórico, preferências, pontos e posições.
 * Tudo aponta para IDs, então o backup continua válido quando o catálogo muda.
 */
import { z } from 'zod'
import type { GtaMapDatabase } from '../database/db'

/** Versão do FORMATO do arquivo de backup. */
export const BACKUP_FORMAT_VERSION = 1
export const BACKUP_FORMAT = 'gta6-map-backup'

const iso = z.string().min(1)
const statusSchema = z.enum(['pendente', 'em_andamento', 'concluida'])

const progressSchema = z.object({
  activityId: z.string().min(1),
  status: statusSchema,
  favorite: z.boolean(),
  note: z.string(),
  count: z.number().int().nonnegative().optional(),
  updatedAt: iso,
  completedAt: iso.optional(),
})

const campaignSchema = z.object({
  id: z.literal('campaign'),
  currentChapterId: z.string().nullable(),
  completedChapterIds: z.array(z.string()),
  updatedAt: iso,
})

const historySchema = z.object({
  id: z.number().optional(),
  at: iso,
  type: z.enum([
    'status_atividade',
    'favorito',
    'capitulo_atual',
    'capitulo_concluido',
    'capitulo_reaberto',
    'catalogo_atualizado',
    'posicao_definida',
    'ponto_personalizado',
  ]),
  activityId: z.string().optional(),
  chapterId: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
})

const settingsSchema = z.object({
  id: z.literal('settings'),
  showDemo: z.boolean(),
  spoilerProtection: z.boolean(),
})

const coord = z.number().min(0).max(1)
const customMarkerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  note: z.string(),
  x: coord,
  y: coord,
  createdAt: iso,
  updatedAt: iso,
})
const catalogEditSchema = z.object({
  activityId: z.string().min(1),
  changes: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    instructions: z.string().optional(),
    stealthTip: z.string().optional(),
    tips: z.array(z.string()).optional(),
    reward: z.string().optional(),
    verification: z.enum(['confirmada', 'em_verificacao', 'nao_confirmada', 'demo']).optional(),
    regionId: z.string().optional(),
    missable: z.boolean().optional(),
  }),
  updatedAt: iso,
})
const userPositionSchema = z.object({ activityId: z.string().min(1), x: coord, y: coord, updatedAt: iso })

export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.literal(BACKUP_FORMAT_VERSION),
  exportedAt: iso,
  appVersion: z.string(),
  catalogVersion: z.string(),
  data: z.object({
    progress: z.array(progressSchema),
    campaign: campaignSchema.nullable(),
    history: z.array(historySchema),
    settings: settingsSchema.nullable(),
    customMarkers: z.array(customMarkerSchema),
    userPositions: z.array(userPositionSchema),
    // Opcional: backups antigos não têm este campo.
    catalogEdits: z.array(catalogEditSchema).default([]),
  }),
})
export type BackupFile = z.infer<typeof backupSchema>

export class BackupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupError'
  }
}

export async function exportBackup(db: GtaMapDatabase, appVersion: string): Promise<BackupFile> {
  return db.transaction(
    'r',
    [db.progress, db.campaign, db.history, db.settings, db.customMarkers, db.userPositions, db.catalogEdits, db.meta],
    async () => ({
      format: BACKUP_FORMAT,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: new Date().toISOString(),
      appVersion,
      catalogVersion: (await db.meta.get('catalogVersion'))?.value ?? '',
      data: {
        progress: await db.progress.toArray(),
        campaign: (await db.campaign.get('campaign')) ?? null,
        history: await db.history.toArray(),
        settings: (await db.settings.get('settings')) ?? null,
        customMarkers: await db.customMarkers.toArray(),
        userPositions: await db.userPositions.toArray(),
        catalogEdits: await db.catalogEdits.toArray(),
      },
    }),
  )
}

/** Nome sugerido para o arquivo: gta6-map-backup-2026-12-05.json */
export function backupFileName(date = new Date()): string {
  return `gta6-map-backup-${date.toISOString().slice(0, 10)}.json`
}

/** Lê o texto do arquivo e confere tudo. Erros viram mensagens em português. */
export function parseBackup(text: string): BackupFile {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new BackupError('O arquivo não é um JSON válido.')
  }
  if (typeof raw !== 'object' || raw === null || (raw as { format?: unknown }).format !== BACKUP_FORMAT) {
    throw new BackupError('Este arquivo não é um backup do GTA VI Interactive Map.')
  }
  const version = (raw as { formatVersion?: unknown }).formatVersion
  if (typeof version === 'number' && version > BACKUP_FORMAT_VERSION) {
    throw new BackupError('Este backup foi criado por uma versão mais nova do app. Atualize o app e tente de novo.')
  }
  const result = backupSchema.safeParse(raw)
  if (!result.success) {
    const first = result.error.issues[0]
    throw new BackupError(`Backup com dados inválidos (${first.path.join('.') || 'raiz'}: ${first.message}).`)
  }
  return result.data
}

export interface BackupSummary {
  exportedAt: string
  catalogVersion: string
  completed: number
  inProgress: number
  favorites: number
  notes: number
  customMarkers: number
  userPositions: number
  historyEntries: number
  /** IDs de atividades no backup que não existem no catálogo atual. */
  unknownActivityIds: string[]
}

export async function summarizeBackup(db: GtaMapDatabase, backup: BackupFile): Promise<BackupSummary> {
  const known = new Set(await db.activities.toCollection().primaryKeys())
  const ids = new Set([...backup.data.progress.map((p) => p.activityId), ...backup.data.userPositions.map((p) => p.activityId)])
  const p = backup.data.progress
  return {
    exportedAt: backup.exportedAt,
    catalogVersion: backup.catalogVersion,
    completed: p.filter((x) => x.status === 'concluida').length,
    inProgress: p.filter((x) => x.status === 'em_andamento').length,
    favorites: p.filter((x) => x.favorite).length,
    notes: p.filter((x) => x.note.trim()).length,
    customMarkers: backup.data.customMarkers.length,
    userPositions: backup.data.userPositions.length,
    historyEntries: backup.data.history.length,
    unknownActivityIds: [...ids].filter((id) => !known.has(id)),
  }
}

/**
 * Substitui TODOS os dados pessoais pelos do backup, numa única transação:
 * se algo falhar, nada muda. O catálogo não é tocado.
 * Atividades que não existem mais no catálogo são mantidas (órfãs), como no
 * resto do app, para não perder nada.
 */
export async function restoreBackup(db: GtaMapDatabase, backup: BackupFile): Promise<void> {
  await db.transaction('rw', [db.progress, db.campaign, db.history, db.settings, db.customMarkers, db.userPositions, db.catalogEdits], async () => {
    await Promise.all([
      db.progress.clear(),
      db.campaign.clear(),
      db.history.clear(),
      db.settings.clear(),
      db.customMarkers.clear(),
      db.userPositions.clear(),
      db.catalogEdits.clear(),
    ])
    const d = backup.data
    await db.progress.bulkPut(d.progress)
    if (d.campaign) await db.campaign.put(d.campaign)
    // Os IDs do histórico são renumerados para não colidirem.
    await db.history.bulkAdd(d.history.map(({ id: _ignored, ...rest }) => rest))
    if (d.settings) await db.settings.put(d.settings)
    await db.customMarkers.bulkPut(d.customMarkers)
    await db.userPositions.bulkPut(d.userPositions)
    await db.catalogEdits.bulkPut(d.catalogEdits)
  })
}
