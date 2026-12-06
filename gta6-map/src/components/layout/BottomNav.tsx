import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { MOBILE_MORE, MOBILE_PRIMARY, type NavItem } from '../../app/navigation'
import { Icon } from '../ui/Icon'

const itemClass = ({ isActive }: { isActive: boolean }) =>
  [
    'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors',
    isActive ? 'text-pink-soft' : 'text-muted hover:text-text',
  ].join(' ')

/**
 * Barra inferior do celular: quatro módulos principais ao alcance do polegar
 * e um botão "Mais" que abre um painel com os demais.
 */
export function BottomNav() {
  const location = useLocation()
  // Guarda em qual página o painel foi aberto: ao trocar de página,
  // o painel fecha sozinho, sem precisar de um efeito extra.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const moreOpen = openedAt === location.pathname
  const setMoreOpen = (open: boolean) => setOpenedAt(open ? location.pathname : null)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Fecha com a tecla Esc e devolve o foco ao botão.
  useEffect(() => {
    if (!moreOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false)
        buttonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const moreIsActive = MOBILE_MORE.some(
    (item: NavItem) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`),
  )

  return (
    <div className="md:hidden">
      {moreOpen && (
        <>
          {/* Fundo escurecido: tocar fora fecha o painel. */}
          <div
            className="fixed inset-0 z-30 bg-black/50"
            onClick={() => setMoreOpen(false)}
            aria-hidden="true"
          />
          <div
            id={panelId}
            className="fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 rounded-2xl border border-line bg-panel p-2 shadow-[var(--shadow-neon-pink)]"
          >
            <ul>
              {MOBILE_MORE.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      [
                        'flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium',
                        isActive ? 'bg-panel-hover text-pink-soft' : 'text-text hover:bg-panel-hover',
                      ].join(' ')
                    }
                  >
                    <Icon name={item.icon} className="size-5" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <ul className="flex">
          {MOBILE_PRIMARY.map((item) => (
            <li key={item.path} className="flex flex-1">
              <NavLink to={item.path} end={item.path === '/'} className={itemClass}>
                <Icon name={item.icon} className="size-6" />
                {item.shortLabel}
              </NavLink>
            </li>
          ))}
          <li className="flex flex-1">
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={moreOpen}
              aria-controls={panelId}
              onClick={() => setMoreOpen(!moreOpen)}
              className={itemClass({ isActive: moreOpen || moreIsActive })}
            >
              <Icon name={moreOpen ? 'close' : 'more'} className="size-6" />
              Mais
            </button>
          </li>
        </ul>
      </nav>
    </div>
  )
}
