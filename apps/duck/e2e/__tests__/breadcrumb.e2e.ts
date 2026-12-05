import { expect, type Page, test } from '@playwright/test'
import { focusMarksOf, recordOpacities, turnOf, view } from '../measure'

const STEPS = ':is([data-slot="breadcrumb-item"], [data-slot="breadcrumb-separator"])'

function trailOf(page: Page, name: string) {
  return page.getByRole('navigation', { name })
}

test.describe('Breadcrumb', () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) < 1440,
    'the breadcrumb is measured at desktop width; the phone has its own test',
  )

  test('is a navigation landmark holding an ordered list, the current page marked and not a link, the separators hidden', async ({
    page,
  }) => {
    await page.goto(view('breadcrumb-1'), { waitUntil: 'networkidle' })
    const trail = trailOf(page, 'Breadcrumb example')

    await expect(trail.getByRole('list')).toHaveJSProperty('tagName', 'OL')
    await expect(trail.getByRole('listitem')).toHaveText(['Home', 'Duck UI', 'Breadcrumb'])
    await expect(trail.getByRole('link')).toHaveText(['Home', 'Duck UI'])
    await expect(trail.getByRole('link', { name: 'Duck UI' })).toHaveAttribute('href', '/duck-ui')
    await expect(trail.getByText('Breadcrumb', { exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(trail.locator('[data-slot="breadcrumb-separator"]')).toHaveCount(2)
    for (const separator of await trail.locator('[data-slot="breadcrumb-separator"]').all())
      await expect(separator).toHaveAttribute('aria-hidden', 'true')
  })

  test('draws the theme ring on a link reached by the keyboard, and no browser outline beside it', async ({ page }) => {
    await page.goto(view('breadcrumb-1'), { waitUntil: 'networkidle' })

    await page.keyboard.press('Tab')

    const home = page.getByRole('link', { name: 'Home' })
    await expect(home).toBeFocused()
    await expect.poll(() => focusMarksOf(home)).toEqual({ outline: false, ring: true })
  })

  test('takes a link of its own as the element, and a separator of its own between steps', async ({ page }) => {
    await page.goto(view('breadcrumb-5'), { waitUntil: 'networkidle' })

    await expect(trailOf(page, 'Breadcrumb with a custom link').getByRole('link')).toHaveText(['Home', 'Duck UI'])
    await expect(page.locator('[data-slot="breadcrumb-link"]')).toHaveCount(2)

    await page.goto(view('breadcrumb-2'), { waitUntil: 'networkidle' })

    await expect(page.locator('[data-slot="breadcrumb-separator"] svg.lucide-slash')).toHaveCount(2)
    await expect(page.locator('[data-slot="breadcrumb-separator"] svg.lucide-chevron-right')).toHaveCount(0)
  })

  test('folds hidden pages behind a named button that opens a menu of links from the keyboard', async ({ page }) => {
    await page.goto(view('breadcrumb-4'), { waitUntil: 'networkidle' })
    const more = page.getByRole('button', { name: 'Show hidden pages' })

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    await expect(more).toBeFocused()
    await expect.poll(() => focusMarksOf(more)).toEqual({ outline: false, ring: true })
    await expect(more).toHaveAttribute('aria-haspopup', 'menu')

    await page.keyboard.press('Enter')

    await expect(page.getByRole('menuitem', { name: 'Docs' })).toBeFocused()
    await expect(page.getByRole('menuitem', { name: 'Docs' })).toHaveAttribute('href', '/www/introduction')

    await page.keyboard.press('Escape')

    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(more).toBeFocused()
  })

  test('opens a step of its own into a menu of its siblings', async ({ page }) => {
    await page.goto(view('breadcrumb-3'), { waitUntil: 'networkidle' })
    const step = page.getByRole('button', { name: 'Duck UI' })

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    await expect(step).toBeFocused()
    await expect.poll(() => focusMarksOf(step)).toEqual({ outline: false, ring: true })

    await page.keyboard.press('Enter')

    await expect(page.getByRole('menuitem')).toHaveText(['Duck Primitives', 'Duck Motion', 'Duck IAM', 'Duck Upload'])
  })

  test('shows the hidden pages in a menu on a wide screen', async ({ page }) => {
    await page.goto(view('breadcrumb-6'), { waitUntil: 'networkidle' })

    await page.getByRole('button', { name: 'Show hidden pages' }).click()

    await expect(page.getByRole('menuitem')).toHaveText(['Docs'])
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('runs from the right in a right-to-left page, its chevrons turned to point left', async ({ page }) => {
    await page.goto(view('breadcrumb-1'), { waitUntil: 'networkidle' })

    expect(await turnOf(page.locator('[data-slot="breadcrumb-separator"] svg').first())).toBe(0)

    await page.goto(view('breadcrumb-8'), { waitUntil: 'networkidle' })
    const trail = trailOf(page, 'مسار التنقل')

    await expect(trail).toHaveAttribute('dir', 'rtl')
    const lefts = await trail
      .locator('[data-slot="breadcrumb-item"]')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left))
    expect(lefts).toEqual([...lefts].sort((a, b) => b - a))
    for (const chevron of await trail.locator('[data-slot="breadcrumb-separator"] svg').all())
      expect(await turnOf(chevron)).toBe(180)
  })

  test('brings a motion trail in one step after another, from the start', async ({ page }) => {
    const framesOf = await recordOpacities(page, STEPS)
    await page.goto(view('breadcrumb-9'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1, 1])

    const frames = await framesOf()

    expect(frames[0]).toEqual([0, 0, 0, 0, 0, 0, 0])
    expect(frames.find(([first = 0]) => first > 0.5)?.at(-1)).toBeLessThan(0.5)
  })

  test('follows the order it is given by hand, the current page first when its index is lowest', async ({ page }) => {
    const framesOf = await recordOpacities(page, STEPS)
    await page.goto(view('breadcrumb-7'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1])

    const frames = await framesOf()

    expect(frames.find((frame) => (frame.at(-1) ?? 0) > 0.5)?.[0]).toBeLessThan(0.5)
  })

  test('shows a motion trail in one jump for a reader who asks for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const framesOf = await recordOpacities(page, STEPS)
    await page.goto(view('breadcrumb-9'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1, 1])

    expect((await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })
})

test.describe('Breadcrumb on a phone', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 768, 'the drawer only takes over below 768px')

  test('shows the hidden pages in a drawer of links, named and described, that closes on its button', async ({
    page,
  }) => {
    await page.goto(view('breadcrumb-6'), { waitUntil: 'networkidle' })

    await page.getByRole('button', { name: 'Show hidden pages' }).click()

    const drawer = page.getByRole('dialog', { name: 'Hidden pages' })
    await expect(drawer).toHaveAccessibleDescription('The pages between Home and Duck UI.')
    await expect(drawer.getByRole('link')).toHaveText(['Docs'])
    await expect(page.getByRole('menu')).toHaveCount(0)

    await drawer.getByRole('button', { name: 'Close' }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})
