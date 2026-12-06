import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { CountControl } from '../components/activities/CountControl'
import { FavoriteButton } from '../components/activities/FavoriteButton'
import { StatusControl } from '../components/activities/StatusControl'
import { Tag, VerificationBadge } from '../components/ui/Badges'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../hooks/useAppData'
import { db } from '../services/database/db'
import { gridCell } from '../services/map/coordinates'
import { LEONIDA_MAP } from '../services/map/leonidaMap'
import { setActivityNote } from '../services/progress/activityProgressService'
import { statusOf } from '../services/progress/progressCalc'

const AVAILABILITY_LABEL = {
  exclusiva: 'Só nos capítulos indicados',
  a_partir_de: 'A partir de um capítulo (continua disponível depois)',
  independente: 'Independente da campanha',
} as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-panel p-4">
      <h2 className="mb-2 font-display text-lg uppercase">{title}</h2>
      <div className="text-sm">{children}</div>
    </section>
  )
}

const NotYet = ({ children = 'Ainda não cadastrado.' }: { children?: ReactNode }) => <p className="text-muted">{children}</p>

/** Anotação pessoal com salvamento automático (meio segundo depois de parar de digitar). */
function NoteEditor({ activityId, initial }: { activityId: string; initial: string }) {
  const [text, setText] = useState(initial)
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  useEffect(() => {
    if (text === initial) return
    const timer = setTimeout(() => {
      setSaved('saving')
      setActivityNote(db, activityId, text).then(
        () => setSaved('saved'),
        () => setSaved('error'),
      )
    }, 500)
    return () => clearTimeout(timer)
  }, [text, initial, activityId])

  return (
    <label className="block">
      <span className="sr-only">Sua anotação</span>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Ex.: voltar à noite, faltou o item do telhado…"
        className="w-full rounded-lg border border-line bg-bg p-3 text-sm placeholder:text-muted focus-visible:border-cyan"
      />
      <span className="mt-1 block text-xs text-muted" aria-live="polite">
        {saved === 'saving' && 'Salvando…'}
        {saved === 'saved' && 'Salvo neste aparelho.'}
        {saved === 'error' && <span className="text-danger">Não foi possível salvar. Tente de novo.</span>}
      </span>
    </label>
  )
}

export function ActivityDetailPage() {
  const { activityId = '' } = useParams()
  const data = useAppData()
  const [revealed, setRevealed] = useState(false)

  if (!data) return <LoadingState />
  const activity = data.allActivities.find((a) => a.id === activityId)
  if (!activity) {
    return (
      <EmptyState icon="activities" title="Atividade não encontrada">
        <Link to="/atividades" className="text-cyan underline">Voltar às atividades</Link>
      </EmptyState>
    )
  }

  const progress = data.progress.get(activity.id)
  const chapters = activity.chapterIds.map((id) => data.chapterById.get(id)).filter((c) => c !== undefined)
  const category = data.categoryById.get(activity.categoryId)
  const subcategory = category?.subcategories.find((s) => s.id === activity.subcategoryId)
  const region = activity.regionId ? data.regionById.get(activity.regionId) : undefined
  const sources = activity.sourceIds.map((id) => data.sources.find((s) => s.id === id)).filter((s) => s !== undefined)
  const position = data.positionOf(activity)
  const cell = position ? gridCell(position, LEONIDA_MAP) : null
  const availabilityChapter = activity.availability.kind === 'a_partir_de' ? data.chapterById.get(activity.availability.chapterId) : undefined

  if (data.isActivityHidden(activity) && !revealed) {
    return (
      <>
        <Link to="/atividades" className="mb-3 inline-block text-sm text-cyan hover:underline">← Atividades</Link>
        <EmptyState icon="info" title="Atividade oculta para evitar spoilers">
          <p>Ela pertence ao Capítulo {chapters[0]?.order}, que vem depois do seu capítulo atual.</p>
          <button type="button" onClick={() => setRevealed(true)} className="mt-4 min-h-10 rounded-lg border border-pink/60 px-4 text-sm text-pink-soft hover:bg-panel">
            Mostrar mesmo assim
          </button>
        </EmptyState>
      </>
    )
  }

  return (
    <>
      <Link to="/atividades" className="mb-3 inline-block text-sm text-cyan hover:underline">← Atividades</Link>
      <PageHeader title={activity.name} subtitle={[category?.name, subcategory?.name].filter(Boolean).join(' · ')} />

      {activity.verification === 'demo' && (
        <p className="mb-4 rounded-xl border border-cyan/50 bg-surface p-3 text-sm text-cyan">
          ◇ Este é um registro de DEMONSTRAÇÃO. Ele não existe no jogo.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <StatusControl activityId={activity.id} value={statusOf(data.progress, activity.id)} />
            <FavoriteButton activityId={activity.id} active={Boolean(progress?.favorite)} />
          </div>
          {activity.completion && (
            <div className="rounded-xl border border-line bg-panel p-4">
              <CountControl activityId={activity.id} completion={activity.completion} value={progress?.count ?? 0} />
            </div>
          )}

          {activity.warnings.length > 0 && (
            <section className="rounded-xl border border-gold/60 bg-surface p-4 text-sm">
              <h2 className="mb-1 font-display text-lg text-gold uppercase">⚠ Atenção para os 100%</h2>
              <ul className="list-disc space-y-1 pl-5">{activity.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </section>
          )}

          <Section title="Descrição">{activity.description ? <p>{activity.description}</p> : <NotYet>Sem descrição verificada (evitamos texto com spoilers).</NotYet>}</Section>
          <Section title="Como fazer">{activity.instructions ? <p>{activity.instructions}</p> : <NotYet />}</Section>
          <Section title="Abordagem furtiva (stealth)">
            {activity.stealthTip ? <p>{activity.stealthTip}</p> : <NotYet>Nenhuma dica de furtividade verificada para esta atividade ainda. Dicas só entram com fonte ou depois de testadas no jogo.</NotYet>}
          </Section>
          <Section title="Dicas">{activity.tips.length ? <ul className="list-disc space-y-1 pl-5">{activity.tips.map((t) => <li key={t}>{t}</li>)}</ul> : <NotYet />}</Section>
          <Section title="Requisitos">{activity.requirements.length ? <ul className="list-disc space-y-1 pl-5">{activity.requirements.map((r) => <li key={r}>{r}</li>)}</ul> : <NotYet />}</Section>
          <Section title="Recompensa">{activity.reward ? <p>{activity.reward}</p> : <NotYet>Não confirmada.</NotYet>}</Section>
          <Section title="Minha anotação">
            <NoteEditor key={activity.id} activityId={activity.id} initial={progress?.note ?? ''} />
          </Section>
        </div>

        <aside className="space-y-4">
          <Section title="Ficha">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
              <dt className="text-muted">Verificação</dt>
              <dd><VerificationBadge value={activity.verification} /></dd>
              <dt className="text-muted">Capítulos</dt>
              <dd className="flex flex-wrap gap-1">
                {chapters.length ? chapters.map((c) => <Link key={c.id} to={`/capitulos/${c.id}`}><Tag>Cap. {c.order}</Tag></Link>) : '—'}
              </dd>
              {activity.orderInChapter && (<><dt className="text-muted">Ordem</dt><dd className="font-mono">#{activity.orderInChapter}</dd></>)}
              <dt className="text-muted">Disponível</dt>
              <dd>{AVAILABILITY_LABEL[activity.availability.kind]}{availabilityChapter && ` (Cap. ${availabilityChapter.order})`}</dd>
              <dt className="text-muted">Perdível</dt>
              <dd>{activity.missable === undefined ? 'Não informado' : activity.missable ? 'Sim' : 'Não'}</dd>
              <dt className="text-muted">Região</dt>
              <dd>{region?.name ?? 'Não informada'}</dd>
              <dt className="text-muted">No mapa</dt>
              <dd>
                {position ? (
                  <>
                    {cell && <span className="font-mono">{cell} · </span>}
                    {position.origin === 'usuario' ? 'marcada por você (aproximada)' : `do catálogo (${position.accuracy})`}
                  </>
                ) : (
                  'Sem posição'
                )}
                <Link to={`/mapa?posicionar=${activity.id}`} className="mt-1 block text-cyan underline underline-offset-2">
                  {position ? 'Reposicionar no mapa' : 'Marcar posição no mapa'}
                </Link>
              </dd>
              <dt className="text-muted">Atualizado</dt>
              <dd className="font-mono">{activity.updatedAt}</dd>
              <dt className="text-muted">ID</dt>
              <dd className="font-mono text-xs break-all">{activity.id}</dd>
            </dl>
          </Section>
          <Section title="Fontes">
            {sources.length ? (
              <ul className="space-y-2">
                {sources.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-cyan underline underline-offset-2">{s.title}</a>
                    <span className="block text-xs text-muted">{s.publisher}{s.official ? ' (oficial)' : ''} · consultado em {s.accessedAt}</span>
                  </li>
                ))}
              </ul>
            ) : <NotYet>Sem fontes.</NotYet>}
          </Section>
        </aside>
      </div>
    </>
  )
}
