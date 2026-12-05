import { expect, type Page, test } from '@playwright/test'

const TOGGLE = /Switch to (dark|light) theme/

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const held: string[] = []
    const faded: string[] = []
    Object.assign(window, { faded, held })
    new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes)
          if (node instanceof HTMLStyleElement && /^\*[^{]*\{[^}]*transition:\s*none/.test(node.textContent ?? ''))
            held.push(node.textContent ?? '')
    }).observe(document, { childList: true, subtree: true })
    document.addEventListener('transitionrun', (event) => {
      const toggle = document.querySelector('[aria-label^="Switch to"]')
      if (event.target instanceof Element && !toggle?.contains(event.target))
        faded.push(`${event.target.tagName.toLowerCase()} ${event.propertyName}`)
    })
  })
})

function recorded(page: Page) {
  return page.evaluate(() => {
    const { faded, held } = window as unknown as { faded: string[]; held: string[] }
    return { faded: [...faded], held: [...held] }
  })
}

const frames = (page: Page, count: number) =>
  page.evaluate(
    (left) =>
      new Promise<void>((done) => {
        const next = (rest: number) => (rest ? requestAnimationFrame(() => next(rest - 1)) : done())
        next(left)
      }),
    count,
  )

test('a page loads without holding every transition, which restyles every element twice', async ({ page }) => {
  await page.goto('/duck-ui/components/button')
  await expect(page.getByRole('button', { name: TOGGLE })).toBeVisible()
  await frames(page, 3)

  expect((await recorded(page)).held).toEqual([])
})

test('switching the mode fades nothing from one to the other', async ({ page }) => {
  await page.goto('/duck-ui/components/button')
  const toggle = page.getByRole('button', { name: TOGGLE })
  await toggle.hover()
  await page.waitForTimeout(400)
  await page.evaluate(() => (window as unknown as { faded: string[] }).faded.splice(0))
  const before = await page.evaluate(() => document.documentElement.className)

  await toggle.click()
  await expect.poll(() => page.evaluate(() => document.documentElement.className)).not.toBe(before)
  await frames(page, 4)

  expect((await recorded(page)).faded).toEqual([])
  expect(
    await page.locator('head style').evaluateAll((styles) => styles.map((style) => style.textContent)),
  ).not.toContainEqual(expect.stringMatching(/^\*[^{]*\{[^}]*transition:\s*none/))
})
