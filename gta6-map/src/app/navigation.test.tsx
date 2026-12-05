import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { MOBILE_MORE, MOBILE_PRIMARY, NAV_ITEMS } from './navigation'
import { routes } from './router'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('navegação principal', () => {
  it('tem exatamente os sete módulos pedidos', () => {
    expect(NAV_ITEMS.map((item) => item.label)).toEqual([
      'Dashboard',
      'Mapa',
      'Capítulos',
      'Atividades',
      'Colecionáveis',
      'Estatísticas',
      'Configurações',
    ])
  })

  it('divide os módulos do celular sem perder nem repetir nenhum', () => {
    const paths = [...MOBILE_PRIMARY, ...MOBILE_MORE].map((item) => item.path).sort()
    expect(paths).toEqual(NAV_ITEMS.map((item) => item.path).sort())
  })

  it.each(NAV_ITEMS.map((item) => [item.path, item.label] as const))(
    'a rota %s abre a página "%s"',
    (path, label) => {
      renderAt(path)
      expect(screen.getByRole('heading', { level: 1, name: label })).toBeInTheDocument()
    },
  )

  it('clicar num link do menu lateral troca de página e marca o item ativo', async () => {
    const user = userEvent.setup()
    renderAt('/')
    const [sideNav] = screen.getAllByRole('navigation', { name: 'Navegação principal' })
    await user.click(within(sideNav).getByRole('link', { name: 'Mapa' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Mapa' })).toBeInTheDocument()
    expect(within(sideNav).getByRole('link', { name: 'Mapa' })).toHaveAttribute('aria-current', 'page')
  })

  it('o botão "Mais" abre e fecha o painel com os módulos restantes', async () => {
    const user = userEvent.setup()
    renderAt('/')
    const more = screen.getByRole('button', { name: 'Mais' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    await user.click(more)
    expect(more).toHaveAttribute('aria-expanded', 'true')
    // O painel mostra Estatísticas; clicar nele navega e fecha o painel.
    const statsLinks = screen.getAllByRole('link', { name: 'Estatísticas' })
    await user.click(statsLinks[statsLinks.length - 1])
    expect(screen.getByRole('heading', { level: 1, name: 'Estatísticas' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mais' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('a tecla Esc fecha o painel "Mais"', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(screen.getByRole('button', { name: 'Mais' }))
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Mais' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('endereço desconhecido mostra "Página não encontrada"', () => {
    renderAt('/nao-existe')
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
  })
})
