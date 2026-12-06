import type { Activity } from '../types/catalog'

type Unit = NonNullable<Activity['completion']>['unit']

/** Formata um contador: "1.250" para itens, "US$ 100.000" para dólares. */
export function formatCount(value: number, unit: Unit): string {
  return unit === 'dolares'
    ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    : value.toLocaleString('pt-BR')
}
