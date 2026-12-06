import { Link } from 'react-router'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import { useAppData } from '../hooks/useAppData'
import { summarize } from '../services/progress/progressCalc'
import { recentlyCompleted, statsByCategory, suggestNext } from '../services/progress/stats'

function Tile({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

const card = 'rounded-xl border border-line bg-panel p-4'
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })

export function DashboardPage() {
  const data = useAppData()

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Seu progresso em Leonida: capítulo atual, atividades concluídas e o que falta fazer." />
      {!data ? (
        <LoadingState />
      ) : (
        (() => {
          const total = summarize(data.activities, data.progress)
          const current = data.campaign.currentChapterId ? data.chapterById.get(data.campaign.currentChapterId) : undefined
          const suggestions = suggestNext(data.activities, data.campaign, data.progress, data.isActivityHidden)
          const recent = recentlyCompleted(data.activities, [...data.progress.values()])
          const nameOf = (id: string) => {
            const a = data.allActivities.find((x) => x.id === id)
            return a && !data.isActivityHidden(a) ? a.name : 'Atividade oculta (spoiler)'
          }
          return (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
                <section className={card}>
                  <h2 className="font-display text-base text-muted uppercase">Capítulo atual</h2>
                  {current ? (
                    <Link to={`/capitulos/${current.id}`} className="mt-1 block font-display text-2xl uppercase hover:text-cyan">
                      {current.order}. {current.title}
                    </Link>
                  ) : (
                    <p className="mt-1 text-sm">
                      Nenhum capítulo escolhido. <Link to="/capitulos" className="text-cyan underline">Escolher capítulo</Link>
                    </p>
                  )}
                  <p className="mt-1 text-sm text-muted">
                    {data.campaign.completedChapterIds.length} de {data.chapters.length} capítulos marcados como concluídos
                  </p>
                </section>
                <section className={card}>
                  <ProgressBar summary={total} label="Progresso no catálogo cadastrado" />
                  <p className="mt-2 text-xs text-muted">
                    Isto <strong className="text-text">não</strong> é o percentual oficial do jogo: 100% aqui não garante 100% em
                    Grand Theft Auto VI, porque o catálogo ainda está incompleto.
                  </p>
                </section>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Tile label="Cadastradas" value={total.total} hint={data.settings.showDemo ? 'inclui demonstração' : 'sem demonstração'} />
                <Tile label="Concluídas" value={total.completed} />
                <Tile label="Em andamento" value={total.inProgress} />
                <Tile label="Pendentes" value={total.pending} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <section className={card}>
                  <h2 className="mb-3 font-display text-lg uppercase">Sugestões de próximas atividades</h2>
                  {suggestions.length ? (
                    <ul className="space-y-2">
                      {suggestions.map((s) => (
                        <li key={s.activity.id}>
                          <Link to={`/atividades/${s.activity.id}`} className="block rounded-lg px-2 py-1.5 hover:bg-panel-hover">
                            <span className="font-medium">{s.activity.name}</span>
                            <span className="block text-xs text-muted">{s.reason}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">
                      {current ? 'Nada pendente no capítulo atual.' : 'Escolha o capítulo atual para receber sugestões.'}
                    </p>
                  )}
                </section>

                <section className={card}>
                  <h2 className="mb-3 font-display text-lg uppercase">Últimas concluídas</h2>
                  {recent.length ? (
                    <ul className="space-y-1">
                      {recent.map((r) => (
                        <li key={r.activity.id} className="flex items-center justify-between gap-2 text-sm">
                          <Link to={`/atividades/${r.activity.id}`} className="truncate hover:text-cyan">{nameOf(r.activity.id)}</Link>
                          <span className="shrink-0 font-mono text-xs text-muted">{formatDate(r.completedAt)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">Nenhuma atividade concluída ainda.</p>
                  )}
                </section>
              </div>

              <section className={card}>
                <h2 className="mb-3 font-display text-lg uppercase">Progresso por categoria</h2>
                <div className="space-y-3">
                  {statsByCategory(data.activities, data.categories, data.progress)
                    .filter((row) => row.summary.total > 0)
                    .map((row) => <ProgressBar key={row.id} summary={row.summary} label={row.label} />)}
                </div>
                <Link to="/estatisticas" className="mt-3 inline-block text-sm text-cyan underline">Ver estatísticas completas</Link>
              </section>
            </div>
          )
        })()
      )}
    </>
  )
}
