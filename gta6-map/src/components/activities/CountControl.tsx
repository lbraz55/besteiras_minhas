import { useState } from 'react'
import { db } from '../../services/database/db'
import { setActivityCount } from '../../services/progress/activityProgressService'
import type { Activity } from '../../types/catalog'
import { formatCount } from '../../utils/format'

type Completion = NonNullable<Activity['completion']>

/** Contador para metas dos 100% (ex.: 37 de 50 assaltos). */
export function CountControl({ activityId, completion, value }: { activityId: string; completion: Completion; value: number }) {
  const [draft, setDraft] = useState<string | null>(null)
  const step = completion.unit === 'dolares' ? 1000 : 1
  const save = (n: number) => void setActivityCount(db, activityId, n)
  const btn = 'min-h-11 min-w-11 rounded-lg border border-line text-lg font-semibold hover:bg-panel-hover disabled:opacity-40'

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-xs font-medium tracking-wide text-muted uppercase">Meta para os 100%</legend>
      <p className="text-sm">
        <span className="font-mono text-lg">{formatCount(value, completion.unit)}</span>
        <span className="text-muted">
          {' '}de {formatCount(completion.required, completion.unit)}
          {completion.total !== undefined && completion.total !== completion.required && <> (existem {formatCount(completion.total, completion.unit)})</>}
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} disabled={value <= 0} aria-label={`Diminuir ${step}`} onClick={() => save(value - step)}>−</button>
        <label>
          <span className="sr-only">Quantidade feita</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={step}
            value={draft ?? String(value)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => {
              if (draft !== null) save(Number(draft))
              setDraft(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            }}
            className="min-h-11 w-32 rounded-lg border border-line bg-bg px-3 text-center font-mono text-sm"
          />
        </label>
        <button type="button" className={btn} aria-label={`Aumentar ${step}`} onClick={() => save(value + step)}>+</button>
      </div>
      <p className="text-xs text-muted">O status muda sozinho: 0 = pendente, abaixo da meta = em andamento, meta atingida = concluída.</p>
    </fieldset>
  )
}
