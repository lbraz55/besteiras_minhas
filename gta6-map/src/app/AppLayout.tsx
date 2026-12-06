import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { BottomNav } from '../components/layout/BottomNav'
import { SideNav } from '../components/layout/SideNav'
import { PwaStatus } from '../components/pwa/PwaStatus'
import { NAV_ITEMS } from './navigation'

/**
 * Moldura comum a todas as páginas:
 * menu lateral (desktop) + conteúdo + barra inferior (celular).
 */
export function AppLayout() {
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  // Atualiza o título da aba e leva o foco ao conteúdo ao trocar de página
  // (leitores de tela anunciam a nova página).
  useEffect(() => {
    const current =
      NAV_ITEMS.find((item) => item.path === location.pathname) ??
      NAV_ITEMS.find((item) => item.path !== '/' && location.pathname.startsWith(`${item.path}/`))
    document.title = current ? `${current.label} · GTA VI Interactive Map` : 'GTA VI Interactive Map'
    mainRef.current?.focus({ preventScroll: true })
  }, [location.pathname])

  return (
    <div className="flex min-h-dvh">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-panel focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <SideNav />

      <main
        id="conteudo"
        ref={mainRef}
        tabIndex={-1}
        className={
          location.pathname === '/mapa'
            ? 'min-w-0 flex-1 outline-none' // o mapa ocupa a tela inteira
            : 'min-w-0 flex-1 px-4 pt-6 pb-28 outline-none sm:px-6 md:pb-10 lg:px-10'
        }
      >
        <Outlet />
      </main>

      <BottomNav />
      <PwaStatus />
    </div>
  )
}
