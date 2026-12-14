import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: './tests',
  use: { baseURL: url, launchOptions: { executablePath: process.env.CHROME_PATH } },
  webServer: process.env.CUEBOARD_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort', url,
  },
})
