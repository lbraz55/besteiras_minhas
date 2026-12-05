/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import pkg from './package.json' with { type: 'json' }

// Configuração do Vite (servidor de desenvolvimento e build)
// e do Vitest (testes automatizados).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Disponibiliza a versão do package.json para a interface.
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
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
  },
})
