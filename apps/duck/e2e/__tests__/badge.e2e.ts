import { expect, type Page, test } from '@playwright/test'
import { focusMarksOf, recordOpacities, view } from '../measure'

function heightsOf(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-slot="badge"]'), (badge) => badge.getBoundingClientRect().height),
  )
}

test.describe('Badge', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the badge behaves the same at every width')

  test('is plain text: a span with no role, outside the Tab order', async ({ page }) => {
    await page.goto(view('badge-2'), { waitUntil: 'networkidle' })
    const badge = page.locator('[data-slot="badge"]')

    await expect(badge).toHaveText('New')
    expect(await badge.evaluate((span) => [span.tagName, span.getAttribute('role'), span.tabIndex])).toEqual([
      'SPAN',
      null,
      -1,
    ])
  })

  test('draws each variant its own fill, text and border', async ({ page }) => {
    const looks = new Set<string>()
    for (const example of ['badge-1', 'badge-3', 'badge-4', 'badge-5', 'badge-6', 'badge-7', 'badge-9', 'badge-13']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      const badges = page.locator('[data-slot="badge"]')
      const count = example === 'badge-9' ? 3 : 1
      for (let index = 0; index < count; index++)
        looks.add(
          await badges.nth(index).evaluate((badge) => {
            const style = getComputedStyle(badge)
            return `${style.backgroundColor} ${style.color} ${style.borderTopColor} ${style.borderTopStyle}`
          }),
        )
    }

    expect(looks.size).toBe(10)
  })

  test('grows from small to large, and keeps one height with or without an icon', async ({ page }) => {
    await page.goto(view('badge-9'), { waitUntil: 'networkidle' })
    const [, , , small = 0, normal = 0, large = 0] = await heightsOf(page)

    expect(small).toBeLessThan(normal)
    expect(normal).toBeLessThan(large)

    await page.goto(view('badge-10'), { waitUntil: 'networkidle' })

    expect(new Set(await heightsOf(page)).size).toBe(1)
  })

  test('takes a link as its element, drawing the theme ring on keyboard focus and no browser outline', async ({
    page,
  }) => {
    await page.goto(view('badge-12'), { waitUntil: 'networkidle' })
    const link = page.getByRole('link', { name: 'New in 1.1' })

    await expect(link).toHaveAttribute('data-slot', 'badge')
    await page.keyboard.press('Tab')

    await expect(link).toBeFocused()
    await expect.poll(() => focusMarksOf(link)).toEqual({ outline: false, ring: true })
  })

  test('names an icon-only badge button, and its tooltip describes it on focus until Escape', async ({ page }) => {
    await page.goto(view('badge-8'), { waitUntil: 'networkidle' })
    const button = page.getByRole('button', { name: 'Verified' })

    await page.keyboard.press('Tab')

    await expect(button).toBeFocused()
    await expect.poll(() => focusMarksOf(button)).toEqual({ outline: false, ring: true })
    await expect(page.getByRole('tooltip')).toHaveText('Verified account')
    await expect(button).toHaveAccessibleDescription('Verified account')

    await page.keyboard.press('Escape')

    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(button).toBeFocused()
  })

  test('puts its icon on the right of its text in a right-to-left page', async ({ page }) => {
    await page.goto(view('badge-10'), { waitUntil: 'networkidle' })

    const sides = await page.locator('[data-slot="badge"]', { hasText: 'موثّق' }).evaluate((badge) => {
      const text = document.createRange()
      text.selectNodeContents(Array.from(badge.childNodes).find((node) => node.nodeType === Node.TEXT_NODE) as Node)
      return {
        iconLeft: badge.querySelector('svg')?.getBoundingClientRect().left ?? 0,
        textRight: text.getBoundingClientRect().right,
      }
    })

    expect(sides.iconLeft).toBeGreaterThanOrEqual(sides.textRight)
  })

  test('wraps a motion badge in a span, so it can sit inside a line of text, and pops it in from nothing', async ({
    page,
  }) => {
    const framesOf = await recordOpacities(page, ':has(> [data-slot="badge"])')
    await page.goto(view('badge-11'), { waitUntil: 'networkidle' })

    expect(
      await page.locator(':has(> [data-slot="badge"])').evaluateAll((wrappers) => wrappers.map((w) => w.tagName)),
    ).toEqual(['SPAN', 'SPAN', 'SPAN', 'SPAN'])
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1])
    expect((await framesOf())[0]).toEqual([0, 0, 0, 0])
  })

  test('shows a motion badge in one jump, with no frame in between, for a reader who asks for reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const framesOf = await recordOpacities(page, ':has(> [data-slot="badge"])')
    await page.goto(view('badge-11'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1])

    expect((await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })
})
