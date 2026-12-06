import { Link } from 'react-router'
import { BackupSection } from '../components/settings/BackupSection'
import { OfflineSection } from '../components/settings/OfflineSection'
import { LoadingState } from '../components/ui/LoadingState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../hooks/useAppData'
import { db } from '../services/database/db'
import { updateSettings } from '../services/settings/settingsService'

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-muted">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-pink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-text after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  )
}

export function SettingsPage() {
  const data = useAppData()

  return (
    <>
      <PageHeader title="Configurações" subtitle="Preferências, spoilers, backup, uso offline e informações do app." />
      {!data ? (
        <LoadingState />
      ) : (
        <div className="space-y-4">
          <section className="rounded-xl border border-line bg-panel px-5 py-2 divide-y divide-line">
            <Toggle
              label="Proteção contra spoilers"
              description="Esconde os nomes das missões de capítulos depois do seu capítulo atual."
              checked={data.settings.spoilerProtection}
              onChange={(value) => void updateSettings(db, { spoilerProtection: value })}
            />
            <Toggle
              label="Mostrar dados de demonstração"
              description="Exibe registros de exemplo (que não existem no jogo) para você ver como as listas funcionam. Eles nunca contam como conteúdo real."
              checked={data.settings.showDemo}
              onChange={(value) => void updateSettings(db, { showDemo: value })}
            />
          </section>

          <BackupSection />
          <section className="rounded-xl border border-line bg-panel p-5 text-sm">
            <h2 className="font-display text-lg font-medium uppercase">Editor do catálogo</h2>
            <p className="mt-1 text-muted">
              Corrija atividades (dicas de furtividade, verificação, condado…) com o que você confere no jogo e exporte um
              catálogo atualizado para o repositório.
            </p>
            <Link to="/editor" className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-cyan/60 px-4 font-medium text-cyan hover:bg-panel-hover">
              Abrir editor
            </Link>
          </section>
          <OfflineSection />

          <section className="rounded-xl border border-line bg-panel p-5">
            <h2 className="font-display text-lg font-medium uppercase">Sobre</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Versão do app</dt>
              <dd className="font-mono">{__APP_VERSION__}</dd>
              <dt className="text-muted">Catálogo</dt>
              <dd className="font-mono">{data.catalogVersion}</dd>
              <dt className="text-muted">Atividades</dt>
              <dd>
                {data.allActivities.filter((a) => a.verification !== 'demo').length} reais ·{' '}
                {data.allActivities.filter((a) => a.verification === 'demo').length} de demonstração
              </dd>
              <dt className="text-muted">Seus dados</dt>
              <dd>Salvos automaticamente neste aparelho (IndexedDB).</dd>
            </dl>
          </section>

          <section className="rounded-xl border border-line bg-panel p-5 text-sm">
            <h2 className="font-display text-lg font-medium uppercase">Aviso legal</h2>
            <p className="mt-2 text-muted">
              GTA VI Interactive Map é um guia independente feito por fãs, sem fins comerciais. Não tem vínculo, patrocínio
              ou aprovação da Rockstar Games ou da Take-Two Interactive. Grand Theft Auto e os nomes relacionados pertencem
              aos seus respectivos donos.
            </p>
          </section>
        </div>
      )}
    </>
  )
}
