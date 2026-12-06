import { useEffect, useState, type ReactNode } from 'react'
import { db } from '../services/database/db'

type State = { kind: 'loading' } | { kind: 'ready' } | { kind: 'error'; message: string }

/**
 * Antes de mostrar o app, instala (ou atualiza) o catálogo no banco local.
 * Se a versão já estiver instalada, não faz nada. O progresso nunca é apagado.
 */
export function CatalogBootstrap({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    let cancelled = false
    const prepare = async () => {
      // O catálogo fica num arquivo separado (carregado em paralelo e guardado
      // pelo Service Worker), para não pesar na abertura do app.
      const [{ default: catalogJson }, installed] = await Promise.all([
        import('../data/catalog/catalog.json'),
        db.meta.get('catalogVersion'),
      ])
      // Se esta versão do catálogo já está instalada, não há nada a fazer.
      if (installed?.value === catalogJson.catalogVersion) return
      // Só aqui carregamos o validador (zod), que é grande: na maioria das
      // aberturas do app ele nem é baixado.
      const { installCatalog } = await import('../services/catalog/catalogService')
      await installCatalog(db, catalogJson)
    }
    prepare()
      .then(() => !cancelled && setState({ kind: 'ready' }))
      .catch((error: unknown) => {
        console.error(error)
        if (!cancelled) setState({ kind: 'error', message: error instanceof Error ? error.message : String(error) })
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (state.kind === 'loading') {
    return (
      <p role="status" className="p-10 text-center text-muted">
        Preparando o catálogo…
      </p>
    )
  }
  if (state.kind === 'error') {
    return (
      <div role="alert" className="mx-auto max-w-xl p-6">
        <h1 className="font-display text-2xl uppercase text-danger">Não foi possível carregar o catálogo</h1>
        <p className="mt-2 text-sm text-muted">
          Seu progresso salvo não foi alterado. Tente recarregar a página. Se o erro continuar, o arquivo do catálogo
          pode estar com problema:
        </p>
        <pre className="mt-3 overflow-auto rounded-lg bg-panel p-3 font-mono text-xs whitespace-pre-wrap">{state.message}</pre>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-pink px-4 py-2 text-sm font-semibold text-bg"
        >
          Recarregar
        </button>
      </div>
    )
  }
  return <>{children}</>
}
