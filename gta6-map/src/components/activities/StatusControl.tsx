import { useId } from 'react'
import { db } from '../../services/database/db'
import { setActivityStatus } from '../../services/progress/activityProgressService'
import { ACTIVITY_STATUSES, STATUS_LABEL, type ActivityStatus } from '../../types/progress'

/** Seletor de status (pendente / em andamento / concluída) como grupo de opções. */
export function StatusControl({ activityId, value }: { activityId: string; value: ActivityStatus }) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-medium tracking-wide text-muted uppercase">Status</legend>
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-bg p-1">
        {ACTIVITY_STATUSES.map((status) => (
          <label
            key={status}
            className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors has-[:checked]:bg-panel-hover has-[:checked]:text-text has-[:checked]:shadow-[var(--shadow-neon-cyan)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan"
          >
            <input
              type="radio"
              name={name}
              value={status}
              checked={value === status}
              onChange={() => void setActivityStatus(db, activityId, status)}
              className="sr-only"
            />
            {STATUS_LABEL[status]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
