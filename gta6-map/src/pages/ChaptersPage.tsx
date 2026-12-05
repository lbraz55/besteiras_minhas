import { ChapterCard } from '../components/chapters/ChapterCard'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../hooks/useAppData'

export function ChaptersPage() {
  const data = useAppData()

  return (
    <>
      <PageHeader title="Capítulos" subtitle="Os 5 capítulos do modo história. Escolha o capítulo atual e marque os que você já terminou." />
      {!data ? (
        <LoadingState />
      ) : (
        <>
          <p className="mb-4 rounded-xl border border-line bg-surface p-3 text-sm text-muted">
            Escolher o capítulo atual <strong className="text-text">não</strong> conclui os anteriores. Marque cada capítulo
            concluído você mesmo; se errar, use “Reabrir capítulo”.
          </p>
          <ul className="space-y-4">
            {data.chapters.map((chapter) => (
              <ChapterCard key={chapter.id} chapter={chapter} data={data} />
            ))}
          </ul>
        </>
      )}
    </>
  )
}
