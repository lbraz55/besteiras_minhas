/**
 * Aparência dos marcadores por categoria.
 *
 * A IDENTIDADE da categoria vem da FORMA + SÍMBOLO (funciona para daltônicos e
 * em impressão). A cor só reforça. Paleta validada com o validador do guia de
 * visualização (todos os pares: daltonismo ΔE 9,8; visão normal ΔE 18,1).
 */
export type MarkerShape = 'circle' | 'diamond' | 'square' | 'triangle' | 'hexagon' | 'pentagon' | 'pin'

export interface CategoryStyle {
  shape: MarkerShape
  color: string
  /** Cor do símbolo, escolhida para contraste sobre a cor do marcador. */
  glyphColor: string
  glyph: string
  label: string
}

const DARK = '#111318'
const LIGHT = '#ffffff'

export const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  missoes: { shape: 'circle', color: '#e24d8b', glyphColor: DARK, glyph: 'M', label: 'Missões' },
  'easter-eggs': { shape: 'diamond', color: '#e8c547', glyphColor: DARK, glyph: '?', label: 'Easter eggs e mistérios' },
  roubos: { shape: 'square', color: '#a35a2a', glyphColor: LIGHT, glyph: '$', label: 'Roubos' },
  exploracao: { shape: 'triangle', color: '#338ced', glyphColor: DARK, glyph: 'P', label: 'Exploração' },
  colecionaveis: { shape: 'hexagon', color: '#0aac23', glyphColor: DARK, glyph: 'C', label: 'Colecionáveis' },
  desafios: { shape: 'pentagon', color: '#e7e9ee', glyphColor: DARK, glyph: 'D', label: 'Desafios' },
}

export const CUSTOM_MARKER_STYLE: CategoryStyle = { shape: 'pin', color: '#d4af37', glyphColor: DARK, glyph: '★', label: 'Ponto personalizado' }

/** Categorias novas (configuráveis) recebem um estilo neutro com a inicial do nome. */
export function styleForCategory(categoryId: string, categoryName = categoryId): CategoryStyle {
  return (
    CATEGORY_STYLES[categoryId] ?? {
      shape: 'circle',
      color: '#a9aebc',
      glyphColor: DARK,
      glyph: categoryName.charAt(0).toUpperCase() || '•',
      label: categoryName,
    }
  )
}

const SHAPES: Record<MarkerShape, string> = {
  circle: '<circle cx="16" cy="16" r="12"/>',
  diamond: '<path d="M16 2 30 16 16 30 2 16z"/>',
  square: '<rect x="4" y="4" width="24" height="24" rx="3"/>',
  triangle: '<path d="M16 2.5 30 28H2z"/>',
  hexagon: '<path d="M16 2 28.1 9v14L16 30 3.9 23V9z"/>',
  pentagon: '<path d="M16 2.5 29.5 12.3 24.3 28.5H7.7L2.5 12.3z"/>',
  pin: '<path d="M16 30s11-10.2 11-17A11 11 0 0 0 5 13c0 6.8 11 17 11 17z"/>',
}

export interface MarkerVisualState {
  done?: boolean
  inProgress?: boolean
  favorite?: boolean
  approximate?: boolean
  selected?: boolean
}

/** HTML (SVG) do marcador, usado num L.divIcon. Só usa valores internos, nunca texto do usuário. */
export function markerSvg(style: CategoryStyle, state: MarkerVisualState = {}): string {
  const shape = SHAPES[style.shape]
  const glyphY = style.shape === 'triangle' ? 23 : style.shape === 'pin' ? 17 : 20.5
  const ring = state.approximate ? ' stroke-dasharray="3 2.5"' : ''
  const badge = state.done
    ? '<circle cx="26" cy="6" r="5.5" fill="#4cc38a" stroke="#111318" stroke-width="1.5"/><path d="m23.6 6 1.6 1.6 3-3.2" fill="none" stroke="#111318" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
    : state.inProgress
      ? '<circle cx="26" cy="6" r="5.5" fill="#d4af37" stroke="#111318" stroke-width="1.5"/>'
      : ''
  const fav = state.favorite ? `<g fill="none" stroke="#d4af37" stroke-width="2.5">${shape}</g>` : ''
  return `<svg viewBox="-2 -2 36 36" width="100%" height="100%" aria-hidden="true">
${fav ? `<g transform="translate(16 16) scale(1.18) translate(-16 -16)">${fav}</g>` : ''}
<g fill="${style.color}" stroke="#111318" stroke-width="2.2"${ring}>${shape}</g>
<text x="16" y="${glyphY}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="12" fill="${style.glyphColor}">${style.glyph}</text>
${badge}</svg>`
}
