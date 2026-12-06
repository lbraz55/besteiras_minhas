import type { AppData } from '../../hooks/useAppData'
import { DEFAULT_MAP_FILTERS, type MapFilters } from '../../services/map/mapItems'
import { ACTIVITY_STATUSES, STATUS_LABEL, type ActivityStatus } from '../../types/progress'

const selectClass = 'min-h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-text'

interface Props {
  data: AppData
  filters: MapFilters
  onChange: (filters: MapFilters) => void
}

export function MapFiltersPanel({ data, filters, onChange }: Props) {
  const set = <K extends keyof MapFilters>(key: K, value: MapFilters[K]) => onChange({ ...filters, [key]: value })
  const changed = JSON.stringify(filters) !== JSON.stringify(DEFAULT_MAP_FILTERS)

  return (
    <div className="space-y-3 text-sm">
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-muted">
          Capítulo
          <select className={selectClass} value={filters.chapterId} onChange={(e) => set('chapterId', e.target.value)}>
            <option value="">Todos</option>
            {data.chapters.map((c) => <option key={c.id} value={c.id}>{c.order}. {c.title}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted">
          Categoria
          <select className={selectClass} value={filters.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
            <option value="">Todas</option>
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted">
          Região
          <select className={selectClass} value={filters.regionId} onChange={(e) => set('regionId', e.target.value)}>
            <option value="">Todas</option>
            {data.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted">
          Status
          <select className={selectClass} value={filters.status} onChange={(e) => set('status', e.target.value as ActivityStatus | '')}>
            <option value="">Todos</option>
            {ACTIVITY_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>
      </div>
      <div className="space-y-1">
        {([
          ['hideCompleted', 'Ocultar concluídas'],
          ['favoritesOnly', 'Somente favoritas'],
          ['showCustom', 'Mostrar meus pontos personalizados'],
        ] as const).map(([key, label]) => (
          <label key={key} className="flex min-h-10 items-center gap-2">
            <input type="checkbox" className="size-4 accent-pink" checked={filters[key]} onChange={(e) => set(key, e.target.checked)} />
            {label}
          </label>
        ))}
      </div>
      {changed && (
        <button type="button" onClick={() => onChange(DEFAULT_MAP_FILTERS)} className="min-h-10 rounded-lg px-3 text-cyan hover:bg-panel-hover">
          Limpar filtros
        </button>
      )}
    </div>
  )
}
