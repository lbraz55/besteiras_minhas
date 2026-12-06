import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const ROUTES = [
  { path: '/', heading: 'Dashboard' },
  { path: '/mapa', heading: 'Mapa' },
  { path: '/capitulos', heading: 'Capítulos' },
  { path: '/atividades', heading: 'Atividades' },
  { path: '/colecionaveis', heading: 'Colecionáveis' },
  { path: '/estatisticas', heading: 'Estatísticas' },
  { path: '/configuracoes', heading: 'Configurações' },
  { path: '/atividades/ch1-prologue', heading: 'Prologue' },
  { path: '/capitulos/ch1', heading: '1. Just Like Paradise' },
  { path: '/editor', heading: 'Editor do catálogo' },
  { path: '/atividades/req-stick-ups', heading: 'Assaltos a lojas (stick-ups)' },
]

async function open(page: Page, path: string, heading: string) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeAttached()
}

test.describe('páginas e acessibilidade', () => {
  for (const route of ROUTES) {
    test(`${route.path} abre sem erros e sem problemas graves de acessibilidade`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(String(e)))
      await open(page, route.path, route.heading)
      await page.waitForLoadState('networkidle')
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([])
      expect(errors).toEqual([])
    })
  }
})

test('o progresso continua salvo depois de recarregar', async ({ page }) => {
  await page.goto('/atividades?capitulo=ch1')
  const box = page.getByRole('checkbox', { name: /"Gone Fishing"/ })
  // A caixa muda depois de salvar no banco (alguns milissegundos): clica e espera.
  await box.click()
  await expect(box).toBeChecked()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: /"Gone Fishing"/ })).toBeChecked()
})

test('escolher o capítulo atual não conclui os anteriores', async ({ page }) => {
  await page.goto('/capitulos')
  await page.getByRole('button', { name: 'Definir como atual' }).nth(2).click()
  await expect(page.getByRole('button', { name: 'Capítulo atual' })).toBeVisible()
  await expect(page.getByText('✓ Concluído')).toHaveCount(0)
})

test('backup: exportar, apagar os dados e importar de volta', async ({ page }) => {
  await page.goto('/atividades/ch1-gear-up')
  await page.getByText('Concluída', { exact: true }).click()
  await expect(page.getByRole('radio', { name: 'Concluída' })).toBeChecked()

  await page.goto('/configuracoes')
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportar backup (JSON)' }).click()])
  expect(download.suggestedFilename()).toMatch(/^gta6-map-backup-\d{4}-\d{2}-\d{2}\.json$/)
  const file = await download.path()

  // Apaga o progresso direto no banco e confirma que sumiu.
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const req = indexedDB.open('gta6-map')
    req.onsuccess = () => {
      const tx = req.result.transaction('progress', 'readwrite')
      tx.objectStore('progress').clear()
      tx.oncomplete = () => { req.result.close(); resolve() }
      tx.onerror = () => reject(tx.error)
    }
  }))
  await page.goto('/atividades/ch1-gear-up')
  await expect(page.getByRole('radio', { name: 'Pendente' })).toBeChecked()

  await page.goto('/configuracoes')
  await page.getByLabel('Escolher arquivo de backup').setInputFiles(file)
  await expect(page.getByText('Confirmar importação')).toBeVisible()
  await page.getByRole('button', { name: 'Substituir meus dados' }).click()
  await expect(page.getByText(/Backup importado/)).toBeVisible()

  await page.goto('/atividades/ch1-gear-up')
  await expect(page.getByRole('radio', { name: 'Concluída' })).toBeChecked()
})

test('mapa: marcar a posição de uma missão pela ficha', async ({ page }) => {
  await page.goto('/atividades/ch1-prologue')
  await page.getByRole('link', { name: 'Marcar posição no mapa' }).click()
  await expect(page.getByText(/Toque no mapa onde fica/)).toBeVisible()
  const map = page.locator('.leaflet-container')
  await expect(map).toBeVisible()
  const box = (await map.boundingBox())!
  await expect.poll(() => page.locator('.gta-marker').count()).toBeGreaterThan(100)
  const before = await page.locator('.gta-marker').count()
  // Procura um ponto do mapa sem marcador nem painel por cima (o mapa tem muitos marcadores).
  const free = await page.evaluate(({ x, y, width: w, height: h }) => {
    for (let fy = 0.45; fy < 0.9; fy += 0.03)
      for (let fx = 0.15; fx < 0.85; fx += 0.03) {
        const el = document.elementFromPoint(x + w * fx, y + h * fy)
        if (el instanceof HTMLElement && el.classList.contains('leaflet-container')) return { fx, fy }
      }
    return null
  }, box)
  expect(free).not.toBeNull()
  await map.click({ position: { x: box.width * free!.fx, y: box.height * free!.fy } })
  await expect(page.locator('.gta-marker')).toHaveCount(before + 1)
  await expect(page.getByRole('heading', { name: 'Prologue' })).toBeVisible()
  await expect(page.getByText(/posição aproximada marcada por você/)).toBeVisible()
})

test('funciona sem internet depois da primeira visita', async ({ page, context }) => {
  await page.goto('/')
  // Espera o Service Worker assumir o controle da página.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  // Visita o mapa online (o pedaço do mapa e alguns tiles ficam guardados).
  await page.goto('/mapa')
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeVisible()
  await page.waitForLoadState('networkidle')

  await context.setOffline(true)
  for (const route of ROUTES) {
    await page.goto(route.path)
    await expect(page.getByRole('heading', { level: 1, name: route.heading })).toBeAttached()
  }
  await page.goto('/mapa')
  await expect(page.getByText('Sem internet.')).toBeVisible()
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeVisible()
  await context.setOffline(false)
})

test('mapa mostra os locais do mapa oficial e gera a Rota de 100%', async ({ page }) => {
  await page.goto('/mapa')
  await expect.poll(() => page.locator('.gta-marker').count()).toBeGreaterThan(100)
  await page.getByRole('button', { name: 'Rota 100%' }).click()
  await page.getByRole('button', { name: 'Gerar rota' }).click()
  await expect(page.getByText(/parada\(s\) na rota/)).toBeVisible()
  await expect.poll(() => page.locator('.gta-route-number').count()).toBeGreaterThan(5)
})

test('contador dos 100% muda o status sozinho', async ({ page }) => {
  await page.goto('/atividades/req-playlists')
  await page.getByRole('button', { name: 'Aumentar 1' }).click()
  await expect(page.getByRole('radio', { name: 'Em andamento' })).toBeChecked()
  await page.getByRole('button', { name: 'Aumentar 1' }).click()
  await expect(page.getByRole('radio', { name: 'Concluída' })).toBeChecked()
})
