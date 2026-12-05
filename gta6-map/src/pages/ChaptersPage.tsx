import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function ChaptersPage() {
  return (
    <>
      <PageHeader title="Capítulos" subtitle="Os capítulos do modo história, o capítulo atual e o progresso de cada um." />
      <EmptyState icon="chapters" title="Capítulos ainda não cadastrados" phase="Fase 2">
        <p>
          Aqui você vai escolher o capítulo atual, marcar capítulos concluídos e reabrir o progresso se precisar.
          Escolher um capítulo nunca conclui os anteriores automaticamente.
        </p>
      </EmptyState>
    </>
  )
}
