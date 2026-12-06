/** Tipos do mapa. Coordenadas sempre NORMALIZADAS (0 a 1) em relação à imagem do pôster. */

export interface NormalizedPoint {
  x: number
  y: number
}

export interface MapMeta {
  id: string
  name: string
  imageWidth: number
  imageHeight: number
  tileSize: number
  maxNativeZoom: number
  maxZoom: number
  tilePath: string
  attribution: string
  /** Moldura do pôster, em pixels da imagem. */
  frame: { left: number; top: number; right: number; bottom: number }
  /** Grade impressa no pôster (colunas 1..N, linhas A..). */
  grid: { originX: number; originY: number; cellSize: number; columns: number; rows: number }
  controlPoints: { label: string; x: number; y: number; expectedCell: string }[]
}

/** Ponto personalizado criado por você no mapa (progresso pessoal). */
export interface CustomMarker {
  id: string
  name: string
  note: string
  x: number
  y: number
  createdAt: string
  updatedAt: string
}

/** Posição de uma atividade marcada por você (quando o catálogo ainda não tem posição). */
export interface UserPosition {
  activityId: string
  x: number
  y: number
  updatedAt: string
}

/** Correção que você fez numa atividade pelo editor do catálogo (fica só no aparelho até exportar). */
export interface CatalogEdit {
  activityId: string
  changes: {
    name?: string
    description?: string
    instructions?: string
    stealthTip?: string
    tips?: string[]
    reward?: string
    verification?: 'confirmada' | 'em_verificacao' | 'nao_confirmada' | 'demo'
    regionId?: string
    missable?: boolean
  }
  updatedAt: string
}
