import { Link } from 'react-router'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import { useAppData } from '../hooks/useAppData'
import { summarize } from '../services/progress/progressCalc'

export function DashboardPage() {
  const data = useAppData()

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Seu progresso em Leonida: capítulo atual, atividades concluídas e o que falta fazer." />
      {!data ? (
        <LoadingState />
      ) : (
        <div className="space-y-4">
          <section className="rounded-xl border border-line bg-panel p-4">
            <h2 className="font-display text-base text-muted uppercase">Capítulo atual</h2>
            {(() => {
              const current = data.campaign.currentChapterId ? data.chapterById.get(data.campaign.currentChapterId) : undefined
              return current ? (
                <Link to={`/capitulos/${current.id}`} className="mt-1 block text-2xl font-display uppercase hover:text-cyan">
                  {current.order}. {current.title}
                </Link>
              ) : (
                <p className="mt-1 text-sm">
                  Nenhum capítulo escolhido. <Link to="/capitulos" className="text-cyan underline">Escolher capítulo</Link>
                </p>
              )
            })()}
            <p className="mt-1 text-xs text-muted">
              {data.campaign.completedChapterIds.length} de {data.chapters.length} capítulos marcados como concluídos
            </p>
          </section>

          <section className="rounded-xl border border-line bg-panel p-4">
            <ProgressBar summary={summarize(data.activities, data.progress)} label="Catálogo cadastrado" />
          </section>

          <aside className="rounded-xl border border-line bg-surface p-4 text-sm">
            <h2 className="font-display text-base font-medium text-gold uppercase">Como o progresso é contado</h2>
            <p className="mt-1 text-muted">
              O percentual deste app mede apenas as atividades <strong className="text-text">cadastradas no catálogo</strong>.
              Ele não é o percentual oficial do jogo: chegar a 100% aqui não garante 100% em Grand Theft Auto VI.
            </p>
          </aside>

          <p className="text-xs text-muted">Progresso por categoria, últimas atividades e sugestões chegam na Fase 6.</p>
        </div>
      )}
    </>
  )
}
