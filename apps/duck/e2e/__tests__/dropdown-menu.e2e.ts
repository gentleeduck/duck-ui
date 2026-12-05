import { expect, type Locator, test } from '@playwright/test'
import { view } from '../measure'

const boxOf = (target: Locator) =>
  target.evaluate((node) => {
    const { left, top, width, height } = node.getBoundingClientRect()
    return [left, top, width, height].map(Math.round)
  })

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })

test('lays the highlight on the row under the mouse in a right-to-left menu with a scrollbar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 })
  await page.goto(view('dropdown-menu-14'), { waitUntil: 'networkidle' })
  await page.locator('[data-slot="dropdown-menu-trigger"]').first().click()
  const highlight = page.getByRole('menu').locator('[data-slot="menu-highlight"]')
  const row = page.getByRole('menu').getByRole('menuitem').first()

  await row.hover()

  expect(
    await highlight.evaluate(
      (node) => (node.parentElement as HTMLElement).offsetWidth > (node.parentElement as HTMLElement).clientWidth,
    ),
  ).toBe(true)
  await expect.poll(() => boxOf(highlight)).toEqual(await boxOf(row))
})
