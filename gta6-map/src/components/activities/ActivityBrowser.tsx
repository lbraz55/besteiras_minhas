import { useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import type { AppData } from '../../hooks/useAppData'
import { EMPTY_FILTERS, filterActivities, sortActivities, type ActivityFilters } from '../../services/catalog/filters'
import { summarize } from '../../services/progress/progressCalc'
import { ACTIVITY_STATUSES, STATUS_LABEL, type ActivityStatus } from '../../types/progress'
import { ProgressBar } from '../ui/ProgressBar'
import { ActivityRow } from './ActivityRow'

/** Lê os filtros do endereço (URL): assim o botão "voltar" e os links preservam a busca. */
function readFilters(params: URLSearchParams, fixedCategoryId?: string): ActivityFilters {
  const status = params.get('status') ?? ''
  return {
    query: params.get('q') ?? '',
    categoryId: fixedCategoryId ?? params.get('categoria') ?? '',
    chapterId: params.get('capitulo') ?? '',
    regionId: params.get('regiao') ?? '',
    status: (ACTIVITY_STATUSES as readonly string[]).includes(status) ? (status as ActivityStatus) : '',
    favoritesOnly: params.get('favoritos') === '1',
  }
}

const PARAM: Record<keyof ActivityFilters, string> = {
  query: 'q',
  categoryId: 'categoria',
  chapterId: 'capitulo',
  regionId: 'regiao',
  status: 'status',
  favoritesOnly: 'favoritos',
}

const selectClass =
  'min-h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-text focus-visible:border-cyan'

interface Props {
  data: AppData
  /** Quando definido, a lista mostra só esta categoria (ex.: página Colecionáveis). */
  fixedCategoryId?: string
  emptyMessage?: ReactNode
}

export function ActivityBrowser({ data, fixedCategoryId, emptyMessage }: Props) {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params, fixedCategoryId)

  const update = (key: keyof ActivityFilters, value: string | boolean) => {
    const next = new URLSearchParams(params)
    const str = typeof value === 'boolean' ? (value ? '1' : '') : value
    if (str) next.set(PARAM[key], str)
    else next.delete(PARAM[key])
    setParams(next, { replace: true })
  }

  const base = useMemo(
    () => (fixedCategoryId ? data.activities.filter((a) => a.categoryId === fixedCategoryId) : data.activities),
    [data.activities, fixedCategoryId],
  )
  // A lista é pequena (dezenas/centenas de itens): filtrar a cada render é rápido.
  const results = sortActivities(filterActivities(base, data.progress, filters, data.isActivityHidden), data.chapters)

  // Quantos filtros o usuário ligou (a categoria fixa da página não conta).
  const activeFilterCount = (Object.keys(EMPTY_FILTERS) as (keyof ActivityFilters)[]).filter(
    (key) => !(key === 'categoryId' && fixedCategoryId) && Boolean(filters[key]),
  ).length

  return (
    <div className="space-y-4">
      <ProgressBar summary={summarize(base, data.progress)} label={fixedCategoryId ? 'Progresso nesta categoria' : 'Progresso no catálogo exibido'} />

      <form role="search" onSubmit={(e) => e.preventDefault()} className="space-y-3 rounded-xl border border-line bg-surface p-3">
        <label className="block">
          <span className="sr-only">Buscar atividade</span>
          <input
            type="search"
            value={filters.query}
            onChange={(e) => update('query', e.target.value)}
            placeholder="Buscar pelo nome…"
            className="min-h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm placeholder:text-muted focus-visible:border-cyan"
          />
        </label>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {!fixedCategoryId && (
            <label className="text-xs text-muted">
              Categoria
              <select className={selectClass} value={filters.categoryId} onChange={(e) => update('categoryId', e.target.value)}>
                <option value="">Todas</option>
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          )}
          <label className="text-xs text-muted">
            Capítulo
            <select className={selectClass} value={filters.chapterId} onChange={(e) => update('chapterId', e.target.value)}>
              <option value="">Todos</option>
              {data.chapters.map((c) => (
                <option key={c.id} value={c.id}>{c.order}. {c.title}</option>
              ))}
            </select>
          </label>
          <label className="text-xs text-muted">
            Região
            <select className={selectClass} value={filters.regionId} onChange={(e) => update('regionId', e.target.value)}>
              <option value="">Todas</option>
              {data.regions.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </label>
          <label className="text-xs text-muted">
            Status
            <select className={selectClass} value={filters.status} onChange={(e) => update('status', e.target.value)}>
              <option value="">Todos</option>
              {ACTIVITY_STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input type="checkbox" checked={filters.favoritesOnly} onChange={(e) => update('favoritesOnly', e.target.checked)} className="size-4 accent-pink" />
            Somente favoritas
          </label>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => setParams(new URLSearchParams(), { replace: true })}
              className="min-h-10 rounded-lg px-3 text-sm text-cyan hover:bg-panel"
            >
              Limpar filtros ({activeFilterCount})
            </button>
          )}
        </div>
      </form>

      <p className="text-sm text-muted" aria-live="polite">
        {results.length} {results.length === 1 ? 'atividade encontrada' : 'atividades encontradas'}
      </p>

      {results.length > 0 ? (
        <ul className="space-y-2">
          {results.map((activity) => (
            <ActivityRow key={activity.id} activity={activity} data={data} />
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
          {base.length === 0 && emptyMessage ? emptyMessage : 'Nenhuma atividade corresponde aos filtros.'}
        </div>
      )}
    </div>
  )
}
