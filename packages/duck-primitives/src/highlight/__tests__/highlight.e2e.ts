import { expect, test } from '@playwright/test'
import { expectHighlightOn, visitStory } from '../../__tests__/e2e-helpers'

test.describe('Highlight', () => {
  test('slides from item to item through the places between, rather than jumping', async ({ page }) => {
    await visitStory(page, 'highlight--list')
    const highlight = page.locator('[data-slot="highlight"]')

    await page.getByRole('menuitem', { name: 'New file' }).hover()
    await expect(highlight).toHaveAttribute('data-visible', '')
    const tops = await page.evaluate(async () => {
      const node = document.querySelector<HTMLElement>('[data-slot="highlight"]') as HTMLElement
      const seen: number[] = []
      const sample = () => seen.push(Math.round(new DOMMatrix(getComputedStyle(node).transform).m42))
      document
        .querySelectorAll<HTMLElement>('[role="menuitem"]')[2]
        ?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }))
      for (let frame = 0; frame < 15; frame++) {
        sample()
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
      return seen
    })

    expect(tops.at(-1)).toBeGreaterThan(tops[0] as number)
    expect(new Set(tops).size).toBeGreaterThan(3)
  })

  test('passes over a disabled item, and follows the keyboard', async ({ page }) => {
    await visitStory(page, 'highlight--list')
    const highlight = page.locator('[data-slot="highlight"]')

    await page.getByRole('menuitem', { name: 'Rename' }).hover({ force: true })
    await expect(highlight).not.toHaveAttribute('data-visible')

    await page.mouse.move(0, 0)
    await page.getByRole('menuitem', { name: 'Duplicate' }).focus()
    await expect(highlight).toHaveAttribute('data-visible', '')
  })

  test('slides across and down a grid alike', async ({ page }) => {
    await visitStory(page, 'highlight--grid')
    const highlight = page.locator('[data-slot="highlight"]')
    await page.getByRole('button', { name: 'Mallard' }).hover()
    await expect(highlight).toHaveAttribute('data-visible', '')
    const merganser = page.getByRole('button', { name: 'Merganser' })
    await merganser.hover()

    await expectHighlightOn(highlight, merganser)
  })
})
