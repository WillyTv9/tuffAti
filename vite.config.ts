import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// base './' + HashRouter: funziona su GitHub Pages con qualsiasi nome di repository
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Tuffati – Quiz Istruttore di Nuoto',
        short_name: 'Tuffati',
        description: 'Simulatore di quiz per il corso da istruttore di nuoto.',
        lang: 'it',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#120C24',
        theme_color: '#6C3BFF',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        globIgnores: ['**/pages.json'],
        maximumFileSizeToCacheInBytes: 3_000_000,
        runtimeCaching: [
          { urlPattern: /\/dispense\/.*\.webp$/, handler: 'CacheFirst', options: { cacheName: 'dispense', expiration: { maxEntries: 400 } } },
          { urlPattern: /pages\.json$/, handler: 'StaleWhileRevalidate', options: { cacheName: 'indice' } }
        ]
      }
    })
  ]
})
