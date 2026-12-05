import { db } from '../../services/database/db'
import { toggleFavorite } from '../../services/progress/activityProgressService'

export function FavoriteButton({ activityId, active, compact = false }: { activityId: string; active: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => void toggleFavorite(db, activityId)}
      title={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      className={[
        'inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border text-sm transition-colors',
        compact ? 'px-2' : 'px-3',
        active ? 'border-gold/60 text-gold' : 'border-line text-muted hover:text-text',
      ].join(' ')}
    >
      <span aria-hidden="true" className="text-base leading-none">{active ? '★' : '☆'}</span>
      <span className={compact ? 'sr-only' : ''}>{active ? 'Favorita' : 'Favoritar'}</span>
    </button>
  )
}
