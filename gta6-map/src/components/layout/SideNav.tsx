import { NavLink } from 'react-router'
import { NAV_ITEMS } from '../../app/navigation'
import { Icon } from '../ui/Icon'

/** Menu lateral, visível a partir de telas médias (tablet/desktop). */
export function SideNav() {
  return (
    <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 flex-col border-r border-line bg-surface">
      <div className="px-5 pt-6 pb-4">
        <p className="font-display text-xl font-semibold uppercase tracking-wide">
          <span className="text-pink-soft">GTA VI</span> <span className="text-cyan">Map</span>
        </p>
        <p className="mt-1 text-xs text-muted">Guia independente · não oficial</p>
        <div className="sunset-line mt-4" />
      </div>

      <nav aria-label="Navegação principal" className="flex-1 px-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-panel text-text shadow-[inset_3px_0_0_var(--color-pink)]'
                      : 'text-muted hover:bg-panel-hover hover:text-text',
                  ].join(' ')
                }
              >
                <Icon name={item.icon} className="size-5" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <p className="px-5 py-4 text-[11px] leading-snug text-muted">
        Projeto de fã sem vínculo com a Rockstar Games ou a Take-Two.
      </p>
    </aside>
  )
}
