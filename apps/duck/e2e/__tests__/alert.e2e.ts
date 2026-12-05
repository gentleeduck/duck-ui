import { expect, type Page, test } from '@playwright/test'
import { recordOpacities, view } from '../measure'

function firstAlert(page: Page) {
  return page.locator('[data-slot="alert"]').first()
}

function iconAndTitle(page: Page) {
  return firstAlert(page).evaluate((alert) => {
    const icon = alert.querySelector(':scope > svg')?.getBoundingClientRect()
    const title = alert.querySelector('[data-slot="alert-title"]')?.getBoundingClientRect()
    return {
      iconLeft: icon?.left ?? 0,
      iconRight: icon?.right ?? 0,
      titleLeft: title?.left ?? 0,
      titleRight: title?.right ?? 0,
    }
  })
}

test.describe('Alert', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the alert behaves the same at every width')

  test('is a status a screen reader reads politely, with its icon in a column before the title', async ({ page }) => {
    await page.goto(view('alert-1'), { waitUntil: 'networkidle' })
    const alert = page.getByRole('status').filter({ hasText: 'Heads up!' })

    await expect(alert).toContainText('You can add components to your app using the CLI.')
    const { iconRight, titleLeft } = await iconAndTitle(page)
    expect(iconRight).toBeLessThan(titleLeft)
  })

  test('takes no focus, since it is a message and not a control', async ({ page }) => {
    await page.goto(view('alert-1'), { waitUntil: 'networkidle' })

    await page.keyboard.press('Tab')

    await expect(firstAlert(page)).not.toBeFocused()
    expect(await firstAlert(page).evaluate((alert) => alert.contains(document.activeElement))).toBe(false)
  })

  test('interrupts as an alert only when destructive, and stays a status when it succeeds or warns', async ({
    page,
  }) => {
    const roles: Record<string, string | null> = {}
    for (const example of ['alert-3', 'alert-4', 'alert-5']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      roles[example] = await firstAlert(page).getAttribute('role')
    }

    expect(roles).toEqual({ 'alert-3': 'status', 'alert-4': 'status', 'alert-5': 'alert' })
  })

  test('tints each tone its own border, background and text', async ({ page }) => {
    const tones = new Set<string>()
    for (const example of ['alert-1', 'alert-3', 'alert-4', 'alert-5']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      tones.add(
        await firstAlert(page).evaluate((alert) => {
          const style = getComputedStyle(alert)
          return `${style.borderTopColor} ${style.backgroundColor} ${style.color}`
        }),
      )
    }

    expect(tones.size).toBe(4)
  })

  test('puts the icon on the right of the title in a right-to-left page', async ({ page }) => {
    await page.goto(view('alert-11'), { waitUntil: 'networkidle' })

    await expect(firstAlert(page)).toHaveAttribute('dir', 'rtl')
    const { iconLeft, titleRight } = await iconAndTitle(page)
    expect(iconLeft).toBeGreaterThan(titleRight)
  })

  test('shows a motion alert, its title and its description in one jump for a reader who asks for reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const framesOf = await recordOpacities(page, '[data-slot^="alert"]')
    await page.goto(view('alert-12'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1])

    expect((await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })

  test('fades a motion alert in otherwise, its description after its title', async ({ page }) => {
    const framesOf = await recordOpacities(page, '[data-slot^="alert"]')
    await page.goto(view('alert-12'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1])

    const frames = await framesOf()
    const title = (frame: number[]) => frame[1] ?? 0
    const description = (frame: number[]) => frame[2] ?? 0

    expect(frames.flat().some((opacity) => opacity > 0 && opacity < 1)).toBe(true)
    expect(description(frames.find((frame) => title(frame) > 0.5) ?? [])).toBeLessThan(0.5)
  })
})
