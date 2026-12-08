import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const base = env.VITE_BASE_PATH || '/';

  return {
    base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon-180.png'],
      manifest: {
        name: 'GymDex · 健身動作速查',
        short_name: 'GymDex',
        description: '健身房組間休息 3 秒單手速查 1,324 個動作與繁體中文發力步驟，支援離線與排隊一鍵換器材。',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0A0B0E',
        theme_color: '#0A0B0E',
        lang: 'zh-Hant',
        categories: ['fitness', 'health', 'sports', 'utilities'],
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache app shell + 1.4MB minified exercises JSON for instant offline startup
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'data/exercises.min.json'],
        globIgnores: ['media/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/media\/images\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-thumbs-v1',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 180,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/gh\/(hasaneyldrm|Aleyhan)\/exercises-dataset@main\/images\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-thumbs-v1',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/gh\/(hasaneyldrm|Aleyhan)\/exercises-dataset@main\/videos\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-gifs-v1',
              expiration: {
                maxEntries: 600,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/(hasaneyldrm|Aleyhan)\/exercises-dataset\/main\/images\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-thumbs-v1',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/media\/videos\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-gifs-v1',
              expiration: {
                maxEntries: 600,
                maxAgeSeconds: 60 * 60 * 24 * 180,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/(hasaneyldrm|Aleyhan)\/exercises-dataset\/main\/videos\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-gifs-v1',
              expiration: {
                maxEntries: 600,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/static\.exercisedb\.dev\/media\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-cdn-gifs-v1',
              expiration: {
                maxEntries: 400,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\/main\/exercises\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gymdex-hd-photos-v1',
              expiration: {
                maxEntries: 800,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  };
});
