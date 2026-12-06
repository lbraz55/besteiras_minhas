/**
 * Tipos do CATÁLOGO GLOBAL: os dados do jogo (capítulos, categorias, regiões,
 * fontes e atividades). É igual para todo mundo e pode ser atualizado.
 *
 * Os tipos são gerados a partir de "esquemas" do zod. O esquema serve para
 * duas coisas ao mesmo tempo:
 *   1. o TypeScript sabe a forma exata de cada objeto (z.infer);
 *   2. na hora de carregar um JSON, o app confere se ele está correto
 *      (catalogSchema.parse) e recusa dados quebrados.
 */
import { z } from 'zod'

/** Identificador estável: minúsculas, números e hífens (ex.: "ch1-gone-fishing"). */
const idSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'ID inválido: use minúsculas, números e hífens')

/** Data no formato AAAA-MM-DD. */
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato AAAA-MM-DD')

/**
 * Estado de verificação de cada informação:
 * - confirmada: conferida no jogo ou em fonte oficial;
 * - em_verificacao: vem de fontes, mas falta conferir (ou as fontes divergem);
 * - nao_confirmada: rumor ou fonte única fraca;
 * - demo: dado de DEMONSTRAÇÃO, não existe no jogo.
 */
export const verificationSchema = z.enum(['confirmada', 'em_verificacao', 'nao_confirmada', 'demo'])
export type Verification = z.infer<typeof verificationSchema>

export const sourceSchema = z.object({
  id: idSchema,
  title: z.string().min(1),
  url: z.url(),
  publisher: z.string().min(1),
  /** Quando a fonte foi consultada. */
  accessedAt: dateSchema,
  official: z.boolean().default(false),
})
export type Source = z.infer<typeof sourceSchema>

export const regionSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  verification: verificationSchema,
  sourceIds: z.array(idSchema).default([]),
})
export type Region = z.infer<typeof regionSchema>

export const chapterSchema = z.object({
  id: idSchema,
  /** Posição no modo história (1 a 5). */
  order: z.number().int().positive(),
  /** Título original, exatamente como no jogo. */
  title: z.string().min(1),
  /** Tradução livre do título para o português. */
  titlePt: z.string().min(1),
  /** Resumo sem spoilers. Vazio enquanto não houver texto verificado. */
  summary: z.string().default(''),
  regionIds: z.array(idSchema).default([]),
  /** Quantidade de missões principais segundo as fontes (pode divergir). */
  expectedMainMissions: z.number().int().nonnegative().optional(),
  notes: z.string().default(''),
  verification: verificationSchema,
  sourceIds: z.array(idSchema).default([]),
})
export type Chapter = z.infer<typeof chapterSchema>

export const subcategorySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
})
export type Subcategory = z.infer<typeof subcategorySchema>

export const categorySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  order: z.number().int(),
  subcategories: z.array(subcategorySchema).default([]),
})
export type Category = z.infer<typeof categorySchema>

/**
 * Disponibilidade em relação à campanha:
 * - exclusiva: só pode ser feita nos capítulos listados em chapterIds;
 * - a_partir_de: libera em um capítulo e continua disponível depois;
 * - independente: não depende da campanha.
 */
export const availabilitySchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('exclusiva') }),
  z.object({ kind: z.literal('a_partir_de'), chapterId: idSchema }),
  z.object({ kind: z.literal('independente') }),
])
export type Availability = z.infer<typeof availabilitySchema>

/**
 * Posição no mapa em coordenadas NORMALIZADAS (0 a 1), com origem no canto
 * superior esquerdo da imagem do mapa. Usada a partir da Fase 4.
 */
export const positionSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  accuracy: z.enum(['exata', 'aproximada', 'desconhecida']),
})
export type Position = z.infer<typeof positionSchema>

export const mediaSchema = z.object({
  type: z.enum(['imagem', 'video']),
  url: z.url(),
  caption: z.string().default(''),
  sourceId: idSchema.optional(),
})

export const activitySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  description: z.string().default(''),
  categoryId: idSchema,
  subcategoryId: idSchema.optional(),
  /** Capítulos associados. Uma atividade aparece em vários capítulos sem ser duplicada. */
  chapterIds: z.array(idSchema).default([]),
  /** Posição na ordem do capítulo, quando conhecida (1, 2, 3…). */
  orderInChapter: z.number().int().positive().optional(),
  availability: availabilitySchema,
  /** Pode ser perdida se a história avançar? Ausente = ainda não se sabe. */
  missable: z.boolean().optional(),
  /** Avisos importantes para os 100% (ex.: ponto sem volta). */
  warnings: z.array(z.string()).default([]),
  regionId: idSchema.optional(),
  position: positionSchema.optional(),
  requirements: z.array(z.string()).default([]),
  /** Recompensa: só preencher quando confirmada. */
  reward: z.string().default(''),
  instructions: z.string().default(''),
  tips: z.array(z.string()).default([]),
  /**
   * Meta numérica para os 100% (ex.: 50 de 91 assaltos, US$ 100.000 em joias).
   * Com ela, a ficha mostra um contador e o status é calculado pelo número.
   */
  completion: z
    .object({
      required: z.number().positive(),
      total: z.number().positive().optional(),
      unit: z.enum(['itens', 'dolares']).default('itens'),
    })
    .optional(),
  /** Dica de abordagem 100% furtiva: só com informação verificada. */
  stealthTip: z.string().default(''),
  media: z.array(mediaSchema).default([]),
  verification: verificationSchema,
  sourceIds: z.array(idSchema).default([]),
  updatedAt: dateSchema,
})
export type Activity = z.infer<typeof activitySchema>

import { CATALOG_SCHEMA_VERSION } from './catalogVersion'
export { CATALOG_SCHEMA_VERSION }

export const catalogSchema = z.object({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  /** Versão do CONTEÚDO (ex.: "2026.12.05-1"). Muda a cada atualização de dados. */
  catalogVersion: z.string().min(1),
  updatedAt: dateSchema,
  sources: z.array(sourceSchema),
  regions: z.array(regionSchema),
  chapters: z.array(chapterSchema),
  categories: z.array(categorySchema),
  activities: z.array(activitySchema),
})
export type Catalog = z.infer<typeof catalogSchema>
