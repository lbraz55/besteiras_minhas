import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { AppData } from '../../hooks/useAppData'
import { db } from '../../services/database/db'
import { gridCell } from '../../services/map/coordinates'
import { LEONIDA_MAP } from '../../services/map/leonidaMap'
import { deleteCustomMarker, removeUserPosition, updateCustomMarker, type EffectivePosition } from '../../services/map/markersService'
import { statusOf } from '../../services/progress/progressCalc'
import type { Activity } from '../../types/catalog'
import type { CustomMarker } from '../../types/map'
import { FavoriteButton } from '../activities/FavoriteButton'
import { StatusControl } from '../activities/StatusControl'
import { Tag, VerificationBadge } from '../ui/Badges'

const btn = 'min-h-10 rounded-lg border border-line px-3 text-sm font-medium hover:bg-panel-hover'

function Shell({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  return (
    <section aria-label={`Detalhes: ${title}`} className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          <h2 className="text-xl font-semibold uppercase break-words">{title}</h2>
        </div>
        <button type="button" onClick={onClose} className="min-h-10 min-w-10 rounded-lg text-muted hover:bg-panel-hover hover:text-text" aria-label="Fechar detalhes">✕</button>
      </div>
      {children}
    </section>
  )
}

export function ActivityMapDetails({ activity, position, data, onClose, onReposition }: {
  activity: Activity
  position: EffectivePosition
  data: AppData
  onClose: () => void
  onReposition: () => void
}) {
  const category = data.categoryById.get(activity.categoryId)
  const chapters = activity.chapterIds.map((id) => data.chapterById.get(id)).filter((c) => c !== undefined)
  const cell = gridCell(position, LEONIDA_MAP)
  return (
    <Shell title={activity.name} subtitle={category?.name} onClose={onClose}>
      <div className="flex flex-wrap gap-1">
        {chapters.map((c) => <Tag key={c.id}>Cap. {c.order}</Tag>)}
        <VerificationBadge value={activity.verification} />
      </div>
      <p className="text-sm text-muted">
        {cell ? <>Quadrante <strong className="font-mono text-text">{cell}</strong> · </> : null}
        {position.origin === 'usuario' ? 'posição aproximada marcada por você' : `posição do catálogo (${position.accuracy})`}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <StatusControl activityId={activity.id} value={statusOf(data.progress, activity.id)} />
        <FavoriteButton activityId={activity.id} active={Boolean(data.progress.get(activity.id)?.favorite)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to={`/atividades/${activity.id}`} className={`${btn} inline-flex items-center border-cyan/60 text-cyan`}>Abrir ficha</Link>
        <button type="button" className={btn} onClick={onReposition}>Reposicionar</button>
        {position.origin === 'usuario' && (
          <button type="button" className={btn} onClick={() => { void removeUserPosition(db, activity.id); onClose() }}>
            Remover do mapa
          </button>
        )}
      </div>
    </Shell>
  )
}

export function CustomMarkerDetails({ marker, onClose }: { marker: CustomMarker; onClose: () => void }) {
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [name, setName] = useState(marker.name)
  const [note, setNote] = useState(marker.note)
  const [error, setError] = useState('')
  const cell = gridCell(marker, LEONIDA_MAP)

  return (
    <Shell title={marker.name} subtitle="Ponto personalizado" onClose={onClose}>
      {cell && <p className="text-sm text-muted">Quadrante <strong className="font-mono text-text">{cell}</strong></p>}
      {editing ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            updateCustomMarker(db, marker.id, { name, note }).then(() => setEditing(false), (err: Error) => setError(err.message))
          }}
        >
          <label className="block text-xs text-muted">Nome
            <input value={name} onChange={(e) => setName(e.target.value)} required className="min-h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-text" />
          </label>
          <label className="block text-xs text-muted">Anotação
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="w-full rounded-lg border border-line bg-bg p-2 text-sm text-text" />
          </label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className={`${btn} border-pink/60 text-pink-soft`}>Salvar</button>
            <button type="button" className={btn} onClick={() => setEditing(false)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-sm">{marker.note || <span className="text-muted">Sem anotação.</span>}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => setEditing(true)}>Editar</button>
            {confirmDelete ? (
              <>
                <button type="button" className={`${btn} border-danger/60 text-danger`} onClick={() => { void deleteCustomMarker(db, marker.id); onClose() }}>
                  Confirmar exclusão
                </button>
                <button type="button" className={btn} onClick={() => setConfirmDelete(false)}>Cancelar</button>
              </>
            ) : (
              <button type="button" className={btn} onClick={() => setConfirmDelete(true)}>Apagar</button>
            )}
          </div>
        </>
      )}
    </Shell>
  )
}

export function NewMarkerForm({ cell, onSave, onCancel }: { cell: string | null; onSave: (name: string, note: string) => Promise<void>; onCancel: () => void }) {
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  return (
    <Shell title="Novo ponto" subtitle={cell ? `Quadrante ${cell}` : 'Fora da grade'} onClose={onCancel}>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(name, note).catch((err: Error) => setError(err.message))
        }}
      >
        <label className="block text-xs text-muted">Nome
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ex.: garagem segura" className="min-h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-text placeholder:text-muted" />
        </label>
        <label className="block text-xs text-muted">Anotação (opcional)
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="w-full rounded-lg border border-line bg-bg p-2 text-sm text-text" />
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" className={`${btn} border-pink/60 text-pink-soft`}>Salvar ponto</button>
          <button type="button" className={btn} onClick={onCancel}>Cancelar</button>
        </div>
      </form>
    </Shell>
  )
}
