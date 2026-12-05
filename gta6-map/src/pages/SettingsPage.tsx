import { PageHeader } from '../components/ui/PageHeader'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Configurações" subtitle="Preferências, proteção contra spoilers, backup e informações do app." />

      <div className="space-y-4">
        <section className="rounded-xl border border-line bg-panel p-5">
          <h2 className="font-display text-lg font-medium uppercase">Sobre</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted">Versão</dt>
            <dd className="font-mono">{__APP_VERSION__}</dd>
            <dt className="text-muted">Dados</dt>
            <dd>Nenhum dado pessoal salvo ainda (banco local chega na Fase 2).</dd>
          </dl>
        </section>

        <section className="rounded-xl border border-line bg-panel p-5 text-sm">
          <h2 className="font-display text-lg font-medium uppercase">Aviso legal</h2>
          <p className="mt-2 text-muted">
            GTA VI Interactive Map é um guia independente feito por fãs. Não tem vínculo, patrocínio ou aprovação da
            Rockstar Games ou da Take-Two Interactive. Grand Theft Auto e os nomes relacionados pertencem aos seus
            respectivos donos.
          </p>
        </section>

        <p className="text-sm text-muted">
          Opções de spoiler, backup (exportar/importar) e instalação aparecem aqui nas Fases 2 e 7.
        </p>
      </div>
    </>
  )
}
