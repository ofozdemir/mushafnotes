import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: [
        'favicon.svg',
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'robots.txt',
        'sitemap.xml',
        'llms.txt',
        'llms-full.txt',
        'auth.html',
      ],
      manifest: {
        name: "Kur'an Defteri — Mushaf & Çalışma Defteri",
        short_name: "Kur'an Defteri",
        description:
          "604 sayfalık Mushaf ve kesintisiz okuma modu, Türkçe satır arası meal, çizgili not defteri, isimli yer imleri ve isteğe bağlı Google Drive yedeği.",
        lang: 'tr',
        dir: 'ltr',
        start_url: '/oku',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#fdfaf3',
        theme_color: '#0f4c3a',
        categories: ['books', 'education', 'lifestyle'],
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,txt,xml}', 'quran/meta.json'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          /^\/auth\.html$/,
          /^\/llms(?:-full)?\.txt$/,
          /^\/robots\.txt$/,
          /^\/sitemap\.xml$/,
        ],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/index\.html$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'app-index-html',
              networkTimeoutSeconds: 3,
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 5 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /\/quran\/(?:pages|surahs)\/.*\.json$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'quran-text-chunks',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/everyayah\.com\/data\/.*\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'quran-audio-clips',
              cacheableResponse: { statuses: [0, 200] },
              rangeRequests: true,
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
          {
            urlPattern: /^https:\/\/api\.quran\.com\/api\/v4\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'quran-com-api',
              networkTimeoutSeconds: 8,
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/api\.quranpedia\.net\/v1\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'quranpedia-api',
              networkTimeoutSeconds: 8,
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/iqra\.website\/api\/public\/v1\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'iqra-tafsir-api',
              networkTimeoutSeconds: 8,
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
})
