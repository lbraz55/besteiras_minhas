import type { ReactNode } from 'react'
import type { Verification } from '../../types/catalog'
import type { ActivityStatus } from '../../types/progress'
import { STATUS_LABEL } from '../../types/progress'

/** Etiqueta do estado de verificação: símbolo + texto (nunca só cor). */
const VERIFICATION: Record<Verification, { symbol: string; label: string; className: string }> = {
  confirmada: { symbol: '✓', label: 'Confirmada', className: 'border-ok/50 text-ok' },
  em_verificacao: { symbol: '?', label: 'Em verificação', className: 'border-warn/50 text-warn' },
  nao_confirmada: { symbol: '!', label: 'Não confirmada', className: 'border-danger/50 text-danger' },
  demo: { symbol: '◇', label: 'Demonstração', className: 'border-cyan/50 text-cyan' },
}

const base = 'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap'

export function VerificationBadge({ value }: { value: Verification }) {
  const v = VERIFICATION[value]
  return (
    <span className={`${base} ${v.className}`} title={`Estado de verificação: ${v.label}`}>
      <span aria-hidden="true" className="font-mono">{v.symbol}</span>
      {v.label}
    </span>
  )
}

const STATUS_STYLE: Record<ActivityStatus, { symbol: string; className: string }> = {
  pendente: { symbol: '○', className: 'border-line text-muted' },
  em_andamento: { symbol: '◐', className: 'border-gold/50 text-gold' },
  concluida: { symbol: '●', className: 'border-ok/50 text-ok' },
}

export function StatusBadge({ value }: { value: ActivityStatus }) {
  const s = STATUS_STYLE[value]
  return (
    <span className={`${base} ${s.className}`}>
      <span aria-hidden="true">{s.symbol}</span>
      {STATUS_LABEL[value]}
    </span>
  )
}

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'pink' | 'gold' }) {
  const tones = { neutral: 'border-line text-muted', pink: 'border-pink/60 text-pink-soft', gold: 'border-gold/60 text-gold' }
  return <span className={`${base} ${tones[tone]}`}>{children}</span>
}
