/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json' with { type: 'json' }

/** Nome do cache dos tiles do mapa (o app usa o mesmo nome para "salvar área offline"). */
export const TILE_CACHE = 'leonida-tiles-v1'

// Configuração do Vite (servidor e build), do PWA e do Vitest (testes).
export default defineConfig({
  // Subpasta de publicação (ex.: "/besteiras_minhas/" no GitHub Pages). Padrão: raiz.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // "prompt": a versão nova só entra quando você clica em "Atualizar".
      registerType: 'prompt',
      includeAssets: ['icons/favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'GTA VI Interactive Map',
        short_name: 'GTA VI Map',
        description: 'Guia independente e não oficial de exploração e progresso de Grand Theft Auto VI.',
        lang: 'pt-BR',
        dir: 'ltr',
        display: 'standalone',
        orientation: 'any',
        background_color: '#111318',
        theme_color: '#111318',
        categories: ['games', 'utilities'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Guardados na instalação: o app inteiro (telas, catálogo, fontes), SEM os tiles do mapa.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}'],
        globIgnores: ['maps/**'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // Tiles: guardados aos poucos, conforme você navega no mapa (ou baixa uma área).
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/maps/tiles/'),
            handler: 'CacheFirst',
            options: {
              cacheName: TILE_CACHE,
              expiration: { maxEntries: 1500 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __TILE_CACHE__: JSON.stringify(TILE_CACHE),
  },
  server: {
    // Necessário para o Codespaces encaminhar a porta corretamente.
    host: true,
    port: 5173,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
    alias: {
      // O módulo virtual do PWA só existe no build; nos testes usamos uma imitação.
      'virtual:pwa-register/react': fileURLToPath(new URL('./src/test/pwaRegisterStub.ts', import.meta.url)),
    },
  },
})
