import type { GroupRow } from '../../services/progress/stats'

/**
 * Tabela de progresso por grupo (capítulo, categoria, região).
 * Uma única série (concluídas/total): barra em uma cor só + números escritos,
 * então a informação nunca depende só da cor e já é uma "visão em tabela".
 */
export function StatsTable({ caption, rows, firstColumn }: { caption: string; rows: GroupRow[]; firstColumn: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-panel">
      <table className="w-full text-sm">
        <caption className="px-4 pt-3 text-left font-display text-lg uppercase">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-muted">
            <th scope="col" className="px-4 py-2 font-medium">{firstColumn}</th>
            <th scope="col" className="px-2 py-2 text-right font-medium">Concluídas</th>
            <th scope="col" className="px-2 py-2 text-right font-medium">Pendentes</th>
            <th scope="col" className="w-1/3 px-4 py-2 font-medium">Progresso</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-line/60 last:border-0">
              <th scope="row" className="px-4 py-2 text-left font-normal">{row.label}</th>
              <td className="px-2 py-2 text-right font-mono">{row.summary.completed}/{row.summary.total}</td>
              <td className="px-2 py-2 text-right font-mono">{row.summary.total - row.summary.completed}</td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg" aria-hidden="true">
                    <div className="h-full rounded-full bg-cyan" style={{ width: `${row.summary.percent}%` }} />
                  </div>
                  <span className="w-10 text-right font-mono text-xs">{row.summary.total ? `${row.summary.percent}%` : '—'}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
