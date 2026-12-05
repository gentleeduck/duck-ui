import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'

// A menubar leaves focus where a click outside put it, so the page has it.
const EXAMPLES = [
  {
    name: 'dropdown-menu-1',
    slot: 'dropdown-menu-trigger',
    item: '[role="menuitem"]',
    outside: 'dropdown-menu-trigger',
  },
  { name: 'menubar-1', slot: 'menubar-trigger', item: '[role="menuitem"]:not([aria-haspopup])', outside: 'body' },
  { name: 'select-1', slot: 'select-trigger', item: '[role="option"]', outside: 'select-trigger' },
]

// Focus goes back once the popup has animated out.
const focused = async (page: Page) => {
  await expect(page.locator('[role="menu"], [role="listbox"]')).toHaveCount(0)
  return page.evaluate(() => {
    const element = document.activeElement as HTMLElement
    return { at: element.dataset.slot ?? element.tagName.toLowerCase(), ringed: element.matches(':focus-visible') }
  })
}

test.describe('Trigger focus on close', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'focus does not change with the width')

  for (const { name, slot, item, outside } of EXAMPLES) {
    test(`${name}: a click on an item or outside leaves no ring on the trigger, and Escape leaves one`, async ({
      page,
    }) => {
      await page.goto(view(name), { waitUntil: 'networkidle' })
      const trigger = page.locator(`[data-slot="${slot}"]`).first()
      const seen = []

      await trigger.click()
      await page.locator(item).filter({ visible: true }).first().click()
      seen.push(await focused(page))
      await trigger.click()
      await page.mouse.click(3, 3)
      seen.push(await focused(page))
      await trigger.click()
      await page.keyboard.press('Escape')
      seen.push(await focused(page))

      expect(seen).toEqual([
        { at: slot, ringed: false },
        { at: outside, ringed: false },
        { at: slot, ringed: true },
      ])
    })
  }
})
