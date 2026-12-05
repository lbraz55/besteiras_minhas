// Gera os ícones PNG do PWA a partir de public/icons/favicon.svg, usando o
// navegador do Playwright para desenhar o SVG.
// Uso (dentro de gta6-map): node scripts/generate_icons.mjs
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const svg = readFileSync('public/icons/favicon.svg', 'utf8')
const targets = [
  { file: 'public/icons/icon-192.png', size: 192, padding: 0 },
  { file: 'public/icons/icon-512.png', size: 512, padding: 0 },
  // "maskable": o sistema pode recortar em círculo; deixamos 20% de margem.
  { file: 'public/icons/icon-maskable-512.png', size: 512, padding: 0.2 },
  { file: 'public/icons/apple-touch-icon.png', size: 180, padding: 0.08 },
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const { file, size, padding } of targets) {
  const inner = Math.round(size * (1 - padding * 2))
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<html><body style="margin:0;background:#111318;display:grid;place-items:center;width:${size}px;height:${size}px">
    <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`)
  await page.screenshot({ path: file, omitBackground: false })
  console.log('ok', file)
}
await browser.close()
