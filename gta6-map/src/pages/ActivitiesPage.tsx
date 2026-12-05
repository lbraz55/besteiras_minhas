import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function ActivitiesPage() {
  return (
    <>
      <PageHeader
        title="Atividades"
        subtitle="Missões, easter eggs, roubos, exploração, colecionáveis e desafios em um catálogo pesquisável."
      />
      <EmptyState icon="activities" title="Catálogo vazio" phase="Fase 3">
        <p>
          Cada atividade terá uma ficha com descrição, região, requisitos, fontes e estado de verificação
          (confirmada, em verificação ou não confirmada).
        </p>
      </EmptyState>
    </>
  )
}
