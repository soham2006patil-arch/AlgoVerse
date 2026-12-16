import { defineConfig } from '@playwright/test'
const production = process.env.PLAYWRIGHT_PRODUCTION === '1'
const baseURL = production ? 'http://127.0.0.1:4173/' : 'http://127.0.0.1:5173/'
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL,
    channel: process.env.CHROME_CHANNEL || 'chrome',
    viewport: { width: 1440, height: 960 },
  },
  webServer: {
    command: production ? 'npm run preview -- --host 127.0.0.1 --strictPort' : 'npm run dev -- --host 127.0.0.1',
    url: baseURL,
    reuseExistingServer: !production,
  },
})
