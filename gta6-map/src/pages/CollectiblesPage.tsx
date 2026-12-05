import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function CollectiblesPage() {
  return (
    <>
      <PageHeader title="Colecionáveis" subtitle="Itens colecionáveis por tipo e região, com o que já foi encontrado." />
      <EmptyState icon="collectibles" title="Nenhum colecionável cadastrado" phase="Fase 3">
        <p>Os tipos de colecionáveis só serão cadastrados depois de confirmados no jogo ou em fontes confiáveis.</p>
      </EmptyState>
    </>
  )
}
