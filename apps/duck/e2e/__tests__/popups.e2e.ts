import { expect, test } from '@playwright/test'
import { openDocsPage } from '../pages'

const PAGES = ['select', 'combobox', 'dropdown-menu', 'popover', 'menubar', 'date-picker']

test.describe('Docs popups', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the page scroll is the same at every width')

  for (const name of PAGES) {
    test(`/duck-ui/components/${name}: opening an example's popup leaves the page where it is`, async ({ page }) => {
      await openDocsPage(page, `/duck-ui/components/${name}`)
      const triggers = page.locator('[duck-preview] [aria-haspopup]:not([disabled]):visible')
      const moved: string[] = []

      for (let index = 0; index < Math.min(await triggers.count(), 6); index++) {
        const trigger = triggers.nth(index)
        await trigger.scrollIntoViewIfNeeded()
        const before = await page.evaluate(() => window.scrollY)
        await trigger.click()
        await page.waitForTimeout(300)
        const after = await page.evaluate(() => window.scrollY)
        if (Math.abs(after - before) > 1) moved.push(`trigger ${index + 1}: ${Math.round(after - before)}px`)
        await page.keyboard.press('Escape')
        await page.waitForTimeout(200)
      }

      expect(moved).toEqual([])
    })
  }
})
