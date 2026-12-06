import { Link } from 'react-router'
import type { AppData } from '../../hooks/useAppData'
import { db } from '../../services/database/db'
import { setActivityStatus } from '../../services/progress/activityProgressService'
import { statusOf } from '../../services/progress/progressCalc'
import type { Activity } from '../../types/catalog'
import { StatusBadge, Tag, VerificationBadge } from '../ui/Badges'
import { formatCount } from '../../utils/format'
import { FavoriteButton } from './FavoriteButton'

/** Uma linha da lista de atividades: caixa "concluída", nome, etiquetas e favorito. */
export function ActivityRow({ activity, data }: { activity: Activity; data: AppData }) {
  const status = statusOf(data.progress, activity.id)
  const hidden = data.isActivityHidden(activity)
  const chapters = activity.chapterIds.map((id) => data.chapterById.get(id)).filter((c) => c !== undefined)
  const displayName = hidden ? `Missão oculta · Capítulo ${chapters[0]?.order ?? '?'}` : activity.name
  const done = status === 'concluida'

  return (
    <li className="flex items-center gap-3 rounded-xl border border-line bg-panel px-3 py-2.5 transition-colors hover:border-panel-hover">
      <input
        type="checkbox"
        checked={done}
        onChange={() => void setActivityStatus(db, activity.id, done ? 'pendente' : 'concluida')}
        aria-label={`Marcar "${displayName}" como ${done ? 'pendente' : 'concluída'}`}
        className="size-5 shrink-0 cursor-pointer accent-pink"
      />
      <div className="min-w-0 flex-1">
        <Link
          to={`/atividades/${activity.id}`}
          className={`block truncate font-medium hover:text-cyan ${done ? 'text-muted line-through decoration-muted/60' : ''} ${hidden ? 'italic' : ''}`}
        >
          {activity.orderInChapter && !hidden ? <span className="mr-1.5 font-mono text-xs text-muted">#{activity.orderInChapter}</span> : null}
          {displayName}
        </Link>
        <div className="mt-1 flex flex-wrap gap-1">
          {chapters.map((c) => (
            <Tag key={c.id}>Cap. {c.order}</Tag>
          ))}
          {activity.subcategoryId === 'secundaria' && <Tag>Opcional</Tag>}
          {activity.warnings.length > 0 && !hidden && <Tag tone="gold">⚠ Atenção</Tag>}
          {activity.completion && (
            <Tag>
              {formatCount(data.progress.get(activity.id)?.count ?? 0, activity.completion.unit)} /{' '}
              {formatCount(activity.completion.required, activity.completion.unit)}
            </Tag>
          )}
          {status !== 'pendente' && <StatusBadge value={status} />}
          <VerificationBadge value={activity.verification} />
        </div>
      </div>
      <FavoriteButton activityId={activity.id} active={Boolean(data.progress.get(activity.id)?.favorite)} compact />
    </li>
  )
}
