import { defineConfig } from '@playwright/test'

const PORT = 3008
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  outputDir: '.e2e-results',
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { height: 900, width: 1440 } } },
    { name: 'tablet', use: { browserName: 'chromium', viewport: { height: 1024, width: 768 } } },
    { name: 'phone', use: { browserName: 'chromium', viewport: { height: 844, width: 390 } } },
  ],
  reporter: process.env.CI ? [['github']] : 'list',
  retries: process.env.CI ? 2 : 0,
  testDir: './e2e',
  testMatch: '**/__tests__/*.e2e.ts',
  // The dev server compiles a page on its first visit, which can take most of a minute.
  timeout: 120_000,
  use: { baseURL },
  webServer: {
    command: 'bun run dev',
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    url: `${baseURL}/duck-ui`,
  },
  // More pages at once than this made the dev server run out of memory and exit.
  workers: 4,
})
