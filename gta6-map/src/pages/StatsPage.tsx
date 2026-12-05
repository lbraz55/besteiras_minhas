import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function StatsPage() {
  return (
    <>
      <PageHeader title="Estatísticas" subtitle="Relatórios por capítulo, categoria e região, histórico e pendências." />
      <EmptyState icon="stats" title="Sem dados para analisar" phase="Fase 6">
        <p>Os relatórios são calculados a partir do seu progresso salvo, por isso aparecem depois do catálogo.</p>
      </EmptyState>
    </>
  )
}
