import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { routes } from '../app/router'
import { installCatalog } from '../services/catalog/catalogService'
import { db } from '../services/database/db'
import { getCampaign } from '../services/progress/campaignService'
import { smallCatalog } from '../test/fixtures'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

beforeEach(async () => {
  await db.delete()
  await db.open()
  await installCatalog(db, smallCatalog())
})

describe('página Capítulos', () => {
  it('mostra os 5 capítulos', async () => {
    renderAt('/capitulos')
    expect(await screen.findAllByRole('link', { name: 'Ver capítulo' })).toHaveLength(5)
  })

  it('"Definir como atual" no capítulo 3 não conclui os anteriores', async () => {
    const user = userEvent.setup()
    renderAt('/capitulos')
    const buttons = await screen.findAllByRole('button', { name: 'Definir como atual' })
    await user.click(buttons[2])
    await screen.findByRole('button', { name: 'Capítulo atual' })
    const campaign = await getCampaign(db)
    expect(campaign.currentChapterId).toBe('ch3')
    expect(campaign.completedChapterIds).toEqual([])
  })

  it('marcar como concluído e reabrir', async () => {
    const user = userEvent.setup()
    renderAt('/capitulos')
    const [first] = await screen.findAllByRole('button', { name: 'Marcar como concluído' })
    await user.click(first)
    const reopen = await screen.findByRole('button', { name: 'Reabrir capítulo' })
    expect((await getCampaign(db)).completedChapterIds).toEqual(['ch1'])
    await user.click(reopen)
    await waitFor(async () => expect((await getCampaign(db)).completedChapterIds).toEqual([]))
  })
})

describe('página Atividades', () => {
  it('a caixa de seleção conclui a atividade e o progresso fica salvo', async () => {
    const user = userEvent.setup()
    renderAt('/atividades')
    const checkbox = await screen.findByRole('checkbox', { name: /Missão Um/ })
    await user.click(checkbox)
    await waitFor(async () => expect((await db.progress.get('m1'))?.status).toBe('concluida'))
  })

  it('a proteção contra spoilers esconde a missão do capítulo 2', async () => {
    renderAt('/atividades')
    expect(await screen.findByText('Missão oculta · Capítulo 2')).toBeInTheDocument()
    expect(screen.queryByText('Missão Dois')).not.toBeInTheDocument()
  })

  it('a busca filtra pelo nome', async () => {
    const user = userEvent.setup()
    renderAt('/atividades')
    await user.type(await screen.findByRole('searchbox', { name: 'Buscar atividade' }), 'colecionavel')
    expect(await screen.findByText('1 atividade encontrada')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Colecionável livre' })).toBeInTheDocument()
  })

  it('os filtros ficam no endereço (URL)', async () => {
    const router = renderAt('/atividades?capitulo=ch1')
    expect(await screen.findByText('2 atividades encontradas')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?capitulo=ch1')
  })
})

describe('ficha da atividade', () => {
  it('mostra os campos e salva status e favorito', async () => {
    const user = userEvent.setup()
    renderAt('/atividades/m1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Missão Um' })).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Em andamento' }))
    await user.click(screen.getByRole('button', { name: /Favoritar/ }))
    await waitFor(async () => expect(await db.progress.get('m1')).toMatchObject({ status: 'em_andamento', favorite: true }))
  })

  it('a anotação é salva automaticamente', async () => {
    const user = userEvent.setup()
    renderAt('/atividades/m1')
    await user.type(await screen.findByRole('textbox', { name: 'Sua anotação' }), 'oi')
    expect(await screen.findByText('Salvo neste aparelho.', {}, { timeout: 2000 })).toBeInTheDocument()
    expect((await db.progress.get('m1'))?.note).toBe('oi')
  })

  it('atividade inexistente mostra aviso', async () => {
    renderAt('/atividades/nao-existe')
    expect(await screen.findByRole('heading', { name: 'Atividade não encontrada' })).toBeInTheDocument()
  })
})

describe('Configurações', () => {
  it('ligar "dados de demonstração" e desligar spoilers salva no banco', async () => {
    const user = userEvent.setup()
    renderAt('/configuracoes')
    const spoiler = await screen.findByRole('switch', { name: /Proteção contra spoilers/ })
    await user.click(spoiler)
    await user.click(screen.getByRole('switch', { name: /dados de demonstração/ }))
    await waitFor(async () => expect(await db.settings.get('settings')).toMatchObject({ spoilerProtection: false, showDemo: true }))
  })
})

describe('Colecionáveis', () => {
  it('lista só a categoria colecionáveis', async () => {
    renderAt('/colecionaveis')
    expect(await screen.findByRole('link', { name: 'Colecionável livre' })).toBeInTheDocument()
    expect(screen.queryByText('Missão Um')).not.toBeInTheDocument()
  })
})

describe('Mapa', () => {
  it('abre com o mapa, a barra de ferramentas e a contagem honesta de posições', async () => {
    renderAt('/mapa')
    expect(await screen.findByRole('region', { name: 'Mapa de Leonida' })).toBeInTheDocument()
    expect(await screen.findByText(/0 no mapa · 3 sem posição/)).toBeInTheDocument()
  })

  it('o modo posicionar mostra o aviso com o nome da atividade', async () => {
    renderAt('/mapa?posicionar=m1')
    expect(await screen.findByText(/Toque no mapa onde fica/)).toBeInTheDocument()
    expect(screen.getByText('Missão Um')).toBeInTheDocument()
  })

  it('a legenda lista as categorias', async () => {
    const user = userEvent.setup()
    renderAt('/mapa')
    await user.click(await screen.findByRole('button', { name: 'Legenda' }))
    expect(screen.getByText('Ponto personalizado (seu)')).toBeInTheDocument()
    expect(screen.getByText('Concluída (selo verde ✓)')).toBeInTheDocument()
  })
})

describe('Dashboard e Estatísticas', () => {
  it('Dashboard sugere a próxima missão do capítulo atual', async () => {
    const base = smallCatalog()
    await installCatalog(db, {
      ...base,
      catalogVersion: 'v-dash',
      activities: base.activities.map((a) => (a.id === 'm1' ? { ...a, subcategoryId: 'principal' } : a)),
    })
    await db.campaign.put({ id: 'campaign', currentChapterId: 'ch1', completedChapterIds: [], updatedAt: '' })
    renderAt('/')
    expect(await screen.findByText('Sugestões de próximas atividades')).toBeInTheDocument()
    expect(await screen.findByText(/Próxima missão principal \(#1\)/)).toBeInTheDocument()
    expect(screen.getByText(/não/, { selector: 'strong' })).toBeInTheDocument()
  })

  it('Estatísticas mostram relatório, tabelas e histórico', async () => {
    await db.campaign.put({ id: 'campaign', currentChapterId: null, completedChapterIds: ['ch1'], updatedAt: '' })
    renderAt('/estatisticas')
    expect(await screen.findByText(/Capítulo 1 está marcado como concluído/)).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Por capítulo' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Por região' })).toBeInTheDocument()
    expect(await screen.findByText(/Catálogo atualizado para a versão v1/)).toBeInTheDocument()
  })
})

describe('Backup nas Configurações', () => {
  it('arquivo que não é JSON mostra erro e não altera nada', async () => {
    const user = userEvent.setup()
    renderAt('/configuracoes')
    const input = await screen.findByLabelText('Escolher arquivo de backup')
    await user.upload(input, new File(['nada a ver'], 'x.json', { type: 'application/json' }))
    expect(await screen.findByText('O arquivo não é um JSON válido.')).toBeInTheDocument()
  })

  it('arquivo válido pede confirmação antes de substituir os dados', async () => {
    const { exportBackup } = await import('../services/backup/backupService')
    const { setActivityStatus } = await import('../services/progress/activityProgressService')
    await setActivityStatus(db, 'm1', 'concluida')
    const backup = await exportBackup(db, 'teste')
    await db.progress.clear()

    const user = userEvent.setup()
    renderAt('/configuracoes')
    const input = await screen.findByLabelText('Escolher arquivo de backup')
    await user.upload(input, new File([JSON.stringify(backup)], 'meu-backup.json', { type: 'application/json' }))
    expect(await screen.findByText('Confirmar importação')).toBeInTheDocument()
    expect(screen.getByText('1 concluídas')).toBeInTheDocument()
    expect(await db.progress.count()).toBe(0) // nada muda antes de confirmar

    await user.click(screen.getByRole('button', { name: 'Substituir meus dados' }))
    expect(await screen.findByText(/Backup importado/)).toBeInTheDocument()
    expect((await db.progress.get('m1'))?.status).toBe('concluida')
  })
})

describe('Editor do catálogo', () => {
  it('salva uma correção e ela aparece na ficha', async () => {
    const user = userEvent.setup()
    renderAt('/editor')
    await user.type(await screen.findByRole('searchbox', { name: 'Buscar atividade para editar' }), 'Missão Um')
    await user.click(screen.getByRole('button', { name: 'Editar' }))
    const stealth = screen.getByLabelText(/Abordagem furtiva/)
    await user.type(stealth, 'Entre pelos fundos.')
    await user.click(screen.getByRole('button', { name: 'Salvar correção' }))
    await waitFor(async () => expect((await db.catalogEdits.get('m1'))?.changes.stealthTip).toBe('Entre pelos fundos.'))
  })
})

describe('Rota de 100% no mapa', () => {
  it('abre o painel e calcula a rota do condado', async () => {
    const user = userEvent.setup()
    renderAt('/mapa')
    await user.click(await screen.findByRole('button', { name: 'Rota 100%' }))
    await user.click(screen.getByRole('button', { name: 'Gerar rota' }))
    expect(await screen.findByText(/parada\(s\) na rota/)).toBeInTheDocument()
  })
})
