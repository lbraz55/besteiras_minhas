import { useState } from 'react'
import { Link } from 'react-router'
import type { AppData } from '../../hooks/useAppData'
import { db } from '../../services/database/db'
import type { RouteResult } from '../../services/map/route'
import { setActivityStatus } from '../../services/progress/activityProgressService'
import { statusOf } from '../../services/progress/progressCalc'
import type { NormalizedPoint } from '../../types/map'

const selectClass = 'min-h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-text'
const btn = 'min-h-10 rounded-lg border px-3 text-sm font-medium disabled:opacity-50'

interface Props {
  data: AppData
  regionId: string
  categoryId: string
  onRegionChange: (id: string) => void
  onCategoryChange: (id: string) => void
  onGenerate: () => void
  onClear: () => void
  onFocus: (point: NormalizedPoint) => void
  result: RouteResult | null
}

export function RoutePanel({ data, regionId, categoryId, onRegionChange, onCategoryChange, onGenerate, onClear, onFocus, result }: Props) {
  const [showDone, setShowDone] = useState(false)
  const stops = result?.stops ?? []
  const visible = showDone ? stops : stops.filter((s) => statusOf(data.progress, s.activity.id) !== 'concluida')

  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">
        Sugere uma ordem para visitar as atividades pendentes de um condado, da mais perto para a mais longe, a partir do
        <strong className="text-text"> centro da tela</strong>. As que podem ser perdidas vêm primeiro.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-muted">
          Condado
          <select className={selectClass} value={regionId} onChange={(e) => onRegionChange(e.target.value)}>
            {data.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted">
          Categoria
          <select className={selectClass} value={categoryId} onChange={(e) => onCategoryChange(e.target.value)}>
            <option value="">Todas</option>
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${btn} border-cyan/60 text-cyan hover:bg-panel-hover`} onClick={onGenerate}>
          {result ? 'Recalcular rota' : 'Gerar rota'}
        </button>
        {result && <button type="button" className={`${btn} border-line hover:bg-panel-hover`} onClick={onClear}>Limpar</button>}
      </div>

      {result && (
        <>
          <p aria-live="polite">
            <strong>{stops.length}</strong> parada(s) na rota
            {result.withoutPosition > 0 && <> · {result.withoutPosition} pendente(s) sem posição no mapa</>}
            {result.locked > 0 && <> · {result.locked} ainda bloqueada(s) pela campanha ou ocultas por spoiler</>}
          </p>
          {stops.length === 0 ? (
            <p className="text-muted">Nada pendente com posição neste condado. Marque posições nas fichas para incluir mais atividades.</p>
          ) : (
            <>
              <label className="flex min-h-9 items-center gap-2 text-xs text-muted">
                <input type="checkbox" className="size-4 accent-pink" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />
                Mostrar as já concluídas
              </label>
              <ol className="space-y-1">
                {visible.map((stop) => {
                  const n = stops.indexOf(stop) + 1
                  const done = statusOf(data.progress, stop.activity.id) === 'concluida'
                  return (
                    <li key={stop.activity.id} className="flex items-center gap-2 rounded-lg bg-panel px-2 py-1.5">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-cyan font-mono text-xs font-bold text-bg">{n}</span>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => void setActivityStatus(db, stop.activity.id, done ? 'pendente' : 'concluida')}
                        aria-label={`Marcar "${stop.activity.name}" como ${done ? 'pendente' : 'concluída'}`}
                        className="size-5 shrink-0 accent-pink"
                      />
                      <button type="button" onClick={() => onFocus(stop.position)} className={`min-w-0 flex-1 truncate text-left hover:text-cyan ${done ? 'text-muted line-through' : ''}`}>
                        {stop.priority && <span className="mr-1 text-gold" title="Pode ser perdida ou tem aviso">⚠</span>}
                        {stop.activity.name}
                      </button>
                      <Link to={`/atividades/${stop.activity.id}`} className="shrink-0 text-xs text-cyan underline">ficha</Link>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
          <p className="text-xs text-muted">
            A ordem usa a distância no mapa em linha reta, sem considerar estradas, água ou tempo de viagem.
          </p>
        </>
      )}
    </div>
  )
}
