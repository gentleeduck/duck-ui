import { readdirSync } from 'node:fs'

const COMPONENT_PAGES = readdirSync(new URL('../content/docs/duck-ui/components', import.meta.url))
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => `/duck-ui/components/${file.slice(0, -'.mdx'.length)}`)

export const DOCS_PAGES = ['/duck-ui', '/duck-ui/faqs', '/duck-ui/installation', '/blocks', ...COMPONENT_PAGES]

export const NO_TRANSITIONS =
  '*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important }'
