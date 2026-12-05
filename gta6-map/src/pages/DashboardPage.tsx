import { Link } from 'react-router'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Seu progresso em Leonida: capítulo atual, atividades concluídas e o que falta fazer."
      />

      <div className="space-y-6">
        <EmptyState icon="dashboard" title="Ainda não há progresso" phase="Fases 2, 3 e 6">
          <p>
            O resumo aparece aqui quando o catálogo de atividades e os capítulos forem cadastrados.
            Enquanto isso, conheça o <Link className="text-cyan underline underline-offset-2" to="/mapa">Mapa</Link> e
            os <Link className="text-cyan underline underline-offset-2" to="/capitulos">Capítulos</Link>.
          </p>
        </EmptyState>

        <aside className="rounded-xl border border-line bg-panel p-4 text-sm">
          <h2 className="font-display text-base font-medium uppercase text-gold">Como o progresso será contado</h2>
          <p className="mt-1 text-muted">
            O percentual deste app mede apenas as atividades <strong className="text-text">cadastradas no catálogo</strong>.
            Ele não é o percentual oficial do jogo: chegar a 100% aqui não garante 100% em Grand Theft Auto VI.
          </p>
        </aside>
      </div>
    </>
  )
}
