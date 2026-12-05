import { ActivityBrowser } from '../components/activities/ActivityBrowser'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../hooks/useAppData'

export function ActivitiesPage() {
  const data = useAppData()
  return (
    <>
      <PageHeader
        title="Atividades"
        subtitle="Missões, easter eggs, roubos, exploração, colecionáveis e desafios. Combine os filtros à vontade."
      />
      {data ? <ActivityBrowser data={data} /> : <LoadingState />}
    </>
  )
}
