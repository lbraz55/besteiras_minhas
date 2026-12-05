import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ActivityRow } from '../components/activities/ActivityRow'
import { Tag, VerificationBadge } from '../components/ui/Badges'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import { useAppData } from '../hooks/useAppData'
import { sortActivities } from '../services/catalog/filters'
import { activitiesOfChapter, summarize } from '../services/progress/progressCalc'

export function ChapterDetailPage() {
  const { chapterId = '' } = useParams()
  const data = useAppData()
  const [revealed, setRevealed] = useState(false)

  if (!data) return <LoadingState />
  const chapter = data.chapterById.get(chapterId)
  if (!chapter) {
    return (
      <EmptyState icon="chapters" title="Capítulo não encontrado">
        <Link to="/capitulos" className="text-cyan underline">Voltar aos capítulos</Link>
      </EmptyState>
    )
  }

  const activities = sortActivities(activitiesOfChapter(data.activities, chapter.id), data.chapters)
  const hidden = data.isChapterHidden(chapter) && !revealed
  // Depois de "Mostrar mesmo assim", as linhas deste capítulo exibem os nomes.
  const rowData = revealed ? { ...data, isActivityHidden: () => false } : data
  const regions = chapter.regionIds.map((id) => data.regionById.get(id)?.name).filter(Boolean)
  const groups = data.categories
    .map((category) => ({
      category,
      main: activities.filter((a) => a.categoryId === category.id && a.subcategoryId !== 'secundaria'),
      optional: activities.filter((a) => a.categoryId === category.id && a.subcategoryId === 'secundaria'),
    }))
    .filter((g) => g.main.length + g.optional.length > 0)

  return (
    <>
      <Link to="/capitulos" className="mb-3 inline-block text-sm text-cyan hover:underline">← Capítulos</Link>
      <PageHeader title={`${chapter.order}. ${chapter.title}`} subtitle={`${chapter.titlePt} (tradução livre)`} />

      <div className="mb-6 space-y-3 rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap gap-1">
          <VerificationBadge value={chapter.verification} />
          {regions.map((name) => <Tag key={name}>{name}</Tag>)}
        </div>
        <ProgressBar summary={summarize(activities, data.progress)} label="Atividades do capítulo" />
        {chapter.notes && <p className="text-sm text-muted"><strong className="text-text">Observação:</strong> {chapter.notes}</p>}
      </div>

      {hidden ? (
        <EmptyState icon="info" title="Conteúdo oculto para evitar spoilers">
          <p>Este capítulo vem depois do seu capítulo atual. As missões ficam escondidas enquanto a proteção contra spoilers estiver ligada (Configurações).</p>
          <button type="button" onClick={() => setRevealed(true)} className="mt-4 min-h-10 rounded-lg border border-pink/60 px-4 text-sm text-pink-soft hover:bg-panel">
            Mostrar mesmo assim
          </button>
        </EmptyState>
      ) : groups.length === 0 ? (
        <EmptyState icon="activities" title="Nenhuma atividade cadastrada neste capítulo"><p>O catálogo ainda não tem atividades ligadas a este capítulo.</p></EmptyState>
      ) : (
        <div className="space-y-6">
          {groups.map(({ category, main, optional }) => (
            <section key={category.id}>
              <h2 className="mb-2 text-xl uppercase">{category.name}</h2>
              {main.length > 0 && (
                <ul className="space-y-2">
                  {main.map((a) => <ActivityRow key={a.id} activity={a} data={rowData} />)}
                </ul>
              )}
              {optional.length > 0 && (
                <>
                  <h3 className="mt-4 mb-2 text-sm font-medium tracking-wide text-muted uppercase">Opcionais</h3>
                  <ul className="space-y-2">
                    {optional.map((a) => <ActivityRow key={a.id} activity={a} data={rowData} />)}
                  </ul>
                </>
              )}
              {main.length > 0 && main.some((a) => a.orderInChapter === undefined) && (
                <p className="mt-2 text-xs text-muted">Itens sem número: as fontes ainda divergem sobre a ordem.</p>
              )}
            </section>
          ))}
        </div>
      )}
    </>
  )
}
