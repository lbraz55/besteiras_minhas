import { Link } from 'react-router'
import { EmptyState } from '../components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <EmptyState icon="info" title="Página não encontrada">
      <p>
        Este endereço não existe. <Link className="text-cyan underline underline-offset-2" to="/">Voltar ao Dashboard</Link>.
      </p>
    </EmptyState>
  )
}
