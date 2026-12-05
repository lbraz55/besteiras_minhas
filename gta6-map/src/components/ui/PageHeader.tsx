interface PageHeaderProps {
  title: string
  subtitle?: string
}

/** Cabeçalho padrão de página: título em Oswald + linha de pôr do sol. */
export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="text-3xl font-semibold uppercase sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      <div className="sunset-line mt-4 w-24" />
    </header>
  )
}
