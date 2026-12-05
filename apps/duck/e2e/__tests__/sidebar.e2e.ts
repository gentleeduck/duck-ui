import { expect, test } from '@playwright/test'
import { DOCS_PAGES } from '../pages'

test.describe('Docs sidebar', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, 'a phone opens the sidebar in a drawer')

  for (const path of DOCS_PAGES.filter((page) => page.startsWith('/duck-ui/'))) {
    test(`${path}: the page's own link is in view when it loads`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' })

      const placement = await page.evaluate(() => {
        const link = document.querySelector<HTMLElement>('aside a[aria-current="page"]')
        if (!link) return 'no link marks the page'
        let box = link.parentElement
        while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement
        if (!box) return 'no box scrolls the sidebar'
        const view = box.getBoundingClientRect()
        const edge = link.getBoundingClientRect()
        return edge.top >= view.top && edge.bottom <= view.bottom
          ? 'in view'
          : `${Math.round(edge.top - view.bottom)}px past the edge`
      })

      expect(placement).toBe('in view')
    })
  }
})
