import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function MapPage() {
  return (
    <>
      <PageHeader title="Mapa" subtitle="Leonida com marcadores, camadas e filtros por capítulo, categoria, região e status." />
      <EmptyState icon="map" title="Mapa ainda não carregado" phase="Fases 4 e 5">
        <p>
          A base cartográfica será adicionada depois de verificarmos a origem e os termos de uso da imagem.
          Nenhum marcador é exibido antes disso, para não mostrar posições inventadas.
        </p>
      </EmptyState>
    </>
  )
}
