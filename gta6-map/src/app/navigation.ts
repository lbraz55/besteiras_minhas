import type { IconName } from '../components/ui/Icon'

/**
 * Lista única dos sete módulos do app.
 * O menu lateral (desktop), a barra inferior (celular) e as rotas
 * leem daqui, então um módulo novo é adicionado em um só lugar.
 */
export interface NavItem {
  path: string
  label: string
  /** Rótulo curto para a barra inferior do celular. */
  shortLabel: string
  icon: IconName
  /** Aparece direto na barra inferior do celular (os demais ficam em "Mais"). */
  primaryOnMobile: boolean
}

export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/', label: 'Dashboard', shortLabel: 'Início', icon: 'dashboard', primaryOnMobile: true },
  { path: '/mapa', label: 'Mapa', shortLabel: 'Mapa', icon: 'map', primaryOnMobile: true },
  { path: '/capitulos', label: 'Capítulos', shortLabel: 'Capítulos', icon: 'chapters', primaryOnMobile: true },
  { path: '/atividades', label: 'Atividades', shortLabel: 'Atividades', icon: 'activities', primaryOnMobile: true },
  { path: '/colecionaveis', label: 'Colecionáveis', shortLabel: 'Coleção', icon: 'collectibles', primaryOnMobile: false },
  { path: '/estatisticas', label: 'Estatísticas', shortLabel: 'Stats', icon: 'stats', primaryOnMobile: false },
  { path: '/configuracoes', label: 'Configurações', shortLabel: 'Ajustes', icon: 'settings', primaryOnMobile: false },
]

export const MOBILE_PRIMARY = NAV_ITEMS.filter((item) => item.primaryOnMobile)
export const MOBILE_MORE = NAV_ITEMS.filter((item) => !item.primaryOnMobile)
