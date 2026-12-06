import { Link } from 'react-router'
import { ActivityBrowser } from '../components/activities/ActivityBrowser'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../hooks/useAppData'

export function CollectiblesPage() {
  const data = useAppData()
  return (
    <>
      <PageHeader title="Colecionáveis" subtitle="Itens colecionáveis por região, com o que você já encontrou." />
      {data ? (
        <ActivityBrowser
          data={data}
          fixedCategoryId="colecionaveis"
          emptyMessage={
            <>
              Nenhum colecionável verificado foi cadastrado ainda. Para ver como a lista funciona, ative os
              <strong className="text-text"> dados de demonstração</strong> em{' '}
              <Link to="/configuracoes" className="text-cyan underline">Configurações</Link>.
            </>
          }
        />
      ) : (
        <LoadingState />
      )}
    </>
  )
}
