import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

interface EmptyStateProps {
  icon: IconName
  title: string
  children: ReactNode
  /** Em qual fase do roteiro este conteúdo chega (mostrado de forma honesta). */
  phase?: string
}

/**
 * Estado vazio: explica o que vai aparecer aqui, sem fingir que já existe.
 */
export function EmptyState({ icon, title, children, phase }: EmptyStateProps) {
  return (
    <section className="rounded-2xl border border-dashed border-line bg-surface px-5 py-8 text-center sm:px-8">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-panel text-cyan">
        <Icon name={icon} className="size-6" />
      </div>
      <h2 className="text-xl font-medium uppercase">{title}</h2>
      <div className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</div>
      {phase && (
        <p className="mt-4 inline-block rounded-full border border-line px-3 py-1 font-mono text-xs text-gold">
          Em construção · {phase}
        </p>
      )}
    </section>
  )
}
