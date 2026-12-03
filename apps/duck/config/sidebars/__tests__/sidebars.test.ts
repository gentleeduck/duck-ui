import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { readDocs } from '../../../plugins/duck-md/content'
import { packageSidebars } from '..'
import { wwwSidebar } from '../www'

interface ISidebarEntry {
  href?: string
  items?: ISidebarEntry[]
}

const hrefs = (items: ISidebarEntry[]): string[] =>
  items.flatMap((item) => [...(item.href ? [item.href] : []), ...hrefs(item.items ?? [])])

// Generated API reference, reached from the reference index its sidebar links.
const REACHED_FROM_AN_INDEX = /^duck-error\/api\/generated\//

const docs = readDocs(path.resolve(import.meta.dirname, '../../../content'))
const sidebars = { ...packageSidebars, www: wwwSidebar }

describe('sidebars', () => {
  test.each(Object.entries(sidebars))('%s lists every page of its package', (name, sidebar) => {
    const listed = new Set(hrefs(sidebar.sidebarNav))
    const unlisted = docs
      .filter((doc) => doc.package === name && !REACHED_FROM_AN_INDEX.test(doc.permalink))
      .map((doc) => `/${doc.permalink}`)
      .filter((href) => !listed.has(href))

    expect(unlisted).toEqual([])
  })

  test('links only to pages that exist', () => {
    const pages = new Set(docs.map((doc) => `/${doc.permalink}`))
    const broken = Object.values(sidebars)
      .flatMap((sidebar) => hrefs(sidebar.sidebarNav))
      .filter((href) => href.startsWith('/') && !pages.has(href))

    expect(broken).toEqual([])
  })
})
