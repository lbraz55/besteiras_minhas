import type { ProgressSummary } from '../../services/progress/progressCalc'

/** Barra de progresso acessível, com o número escrito ao lado. */
export function ProgressBar({ summary, label }: { summary: ProgressSummary; label: string }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted">{label}</span>
        <span className="font-mono">
          {summary.completed}/{summary.total} · {summary.percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={summary.percent}
        aria-valuetext={`${summary.completed} de ${summary.total} concluídas (${summary.percent}%)`}
        className="h-2 overflow-hidden rounded-full bg-bg"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-pink to-cyan transition-[width] duration-500"
          style={{ width: `${summary.percent}%` }}
        />
      </div>
    </div>
  )
}
