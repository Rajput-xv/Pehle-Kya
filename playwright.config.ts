import { defineConfig } from '@playwright/test'

const port = Number(process.env.PLAYWRIGHT_PREVIEW_PORT ?? 4173)
const previewUrl = `http://127.0.0.1:${port}/Pehle-Kya/`

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: previewUrl,
    serviceWorkers: 'block',
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL,
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: previewUrl,
  },
})
