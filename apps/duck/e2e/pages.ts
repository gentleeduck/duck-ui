import { readdirSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'

const COMPONENT_PAGES = readdirSync(new URL('../content/docs/duck-ui/components', import.meta.url))
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => `/duck-ui/components/${file.slice(0, -'.mdx'.length)}`)

export const DOCS_PAGES = ['/duck-ui', '/duck-ui/faqs', '/duck-ui/installation', '/blocks', ...COMPONENT_PAGES]

export const NO_TRANSITIONS =
  '*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important }'

/** Opens a docs page once every example on it has drawn, since one off the screen draws on its turn after the load. */
export async function openDocsPage(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' })
  await expect(page.locator('[duck-preview] output', { hasText: 'Loading preview' })).toHaveCount(0, {
    timeout: 60_000,
  })
}
