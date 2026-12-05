/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

/** Versão do app, injetada pelo vite.config.ts a partir do package.json. */
declare const __APP_VERSION__: string
/** Nome do cache dos tiles do mapa (o mesmo usado pelo Service Worker). */
declare const __TILE_CACHE__: string
