import { useLiveQuery } from 'dexie-react-hooks'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { StatsTable } from '../components/ui/StatsTable'
import { useAppData } from '../hooks/useAppData'
import { db } from '../services/database/db'
import { describeHistory, pendingReport, regionsByPending, statsByCategory, statsByChapter, statsByRegion } from '../services/progress/stats'

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export function StatsPage() {
  const data = useAppData()
  const history = useLiveQuery(() => db.history.orderBy('at').reverse().limit(30).toArray())

  return (
    <>
      <PageHeader title="Estatísticas" subtitle="Relatórios por capítulo, categoria e região, pendências e histórico." />
      {!data ? (
        <LoadingState />
      ) : (
        (() => {
          const regionRows = statsByRegion(data.activities, data.regions, data.progress)
          const topRegions = regionsByPending(regionRows).slice(0, 3)
          const report = pendingReport({
            activities: data.activities,
            chapters: data.chapters,
            regions: data.regions,
            campaign: data.campaign,
            progress: data.progress,
            unlockedOrder: data.unlockedOrder,
          })
          const nameOf = (id: string) => {
            const a = data.allActivities.find((x) => x.id === id)
            if (!a) return 'Atividade removida do catálogo'
            return data.isActivityHidden(a) ? 'Atividade oculta (spoiler)' : a.name
          }
          const chapterLabel = (id: string) => {
            const c = data.chapterById.get(id)
            return c ? `Capítulo ${c.order}` : id
          }
          return (
            <div className="space-y-6">
              <section className="rounded-xl border border-gold/50 bg-surface p-4">
                <h2 className="mb-2 font-display text-lg text-gold uppercase">Relatório de pendências</h2>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">
                  {report.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </section>

              <StatsTable caption="Por capítulo" firstColumn="Capítulo" rows={statsByChapter(data.activities, data.chapters, data.progress)} />
              <p className="-mt-4 text-xs text-muted">Uma atividade ligada a dois capítulos aparece nos dois, mas conta uma vez só no total geral.</p>
              <StatsTable caption="Por categoria" firstColumn="Categoria" rows={statsByCategory(data.activities, data.categories, data.progress)} />
              <StatsTable caption="Por região" firstColumn="Região" rows={regionRows} />
              {topRegions.length > 0 && (
                <p className="-mt-4 text-sm">
                  Regiões com mais pendências:{' '}
                  {topRegions.map((r) => `${r.label} (${r.summary.total - r.summary.completed})`).join(', ')}.
                </p>
              )}

              <section className="rounded-xl border border-line bg-panel p-4">
                <h2 className="mb-2 font-display text-lg uppercase">Histórico de alterações</h2>
                {!history ? (
                  <LoadingState />
                ) : history.length === 0 ? (
                  <p className="text-sm text-muted">Nada registrado ainda.</p>
                ) : (
                  <ol className="space-y-1 text-sm">
                    {history.map((entry) => (
                      <li key={entry.id} className="flex gap-3">
                        <span className="shrink-0 font-mono text-xs text-muted">{formatDateTime(entry.at)}</span>
                        <span>{describeHistory(entry, nameOf, chapterLabel)}</span>
                      </li>
                    ))}
                  </ol>
                )}
                <p className="mt-2 text-xs text-muted">Mostra as 30 alterações mais recentes.</p>
              </section>
            </div>
          )
        })()
      )}
    </>
  )
}
