/**
 * Tipos do PROGRESSO PESSOAL: o que você fez no jogo.
 * Fica separado do catálogo e NUNCA é apagado quando o catálogo é atualizado.
 * Tudo aponta para IDs (activityId, chapterId), nunca para nomes.
 */

export type ActivityStatus = 'pendente' | 'em_andamento' | 'concluida'

export const ACTIVITY_STATUSES: readonly ActivityStatus[] = ['pendente', 'em_andamento', 'concluida']

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
}

/** Progresso de UMA atividade. Só existe depois que você mexe nela. */
export interface ActivityProgress {
  activityId: string
  status: ActivityStatus
  favorite: boolean
  /** Anotação pessoal livre. */
  note: string
  /** Contador para atividades com meta numérica (ex.: 37 de 50 assaltos). */
  count?: number
  updatedAt: string // ISO 8601
  completedAt?: string // ISO 8601
}

/** Progresso da campanha (um único registro, id fixo "campaign"). */
export interface CampaignProgress {
  id: 'campaign'
  /** Capítulo em que você está agora (null = ainda não escolheu). */
  currentChapterId: string | null
  /** Capítulos que VOCÊ marcou como concluídos (nunca automático). */
  completedChapterIds: string[]
  updatedAt: string
}

export type HistoryEventType =
  | 'status_atividade'
  | 'favorito'
  | 'capitulo_atual'
  | 'capitulo_concluido'
  | 'capitulo_reaberto'
  | 'catalogo_atualizado'
  | 'posicao_definida'
  | 'ponto_personalizado'

/** Registro do histórico de alterações (usado nas Estatísticas). */
export interface HistoryEntry {
  id?: number
  at: string
  type: HistoryEventType
  activityId?: string
  chapterId?: string
  from?: string
  to?: string
}

/** Preferências do usuário (um único registro, id fixo "settings"). */
export interface UserSettings {
  id: 'settings'
  /** Mostrar atividades de demonstração (dados que não existem no jogo). */
  showDemo: boolean
  /** Esconder nomes de missões de capítulos depois do atual. */
  spoilerProtection: boolean
}

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'settings',
  showDemo: false,
  spoilerProtection: true,
}
