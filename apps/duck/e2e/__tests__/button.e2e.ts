import { expect, type Locator, type Page, test } from '@playwright/test'
import { focusMarksOf, recordOpacities, turnOf, view } from '../measure'

function lookOf(button: Locator) {
  return button.evaluate((element) => {
    const style = getComputedStyle(element)
    return `${style.backgroundColor} ${style.color} ${style.borderTopColor} ${style.borderTopStyle} ${style.borderTopWidth} ${style.boxShadow}`
  })
}

function sizeOf(button: Locator) {
  return button.evaluate((element) => {
    const { height, width } = element.getBoundingClientRect()
    return [Math.round(width), Math.round(height)]
  })
}

function fillOf(button: Locator) {
  return button.evaluate((element) => {
    const pen = document.createElement('canvas').getContext('2d')
    if (!pen) return { alpha: 0, light: 0 }
    pen.fillStyle = getComputedStyle(element).backgroundColor
    pen.fillRect(0, 0, 1, 1)
    const [red = 0, green = 0, blue = 0, alpha = 0] = pen.getImageData(0, 0, 1, 1).data
    return { alpha: Math.round((alpha / 255) * 100) / 100, light: red + green + blue }
  })
}

function iconOf(button: Locator) {
  return button.locator('span[aria-hidden="true"]').evaluate((icon) => ({
    opacity: Number(getComputedStyle(icon).opacity),
    width: Math.round(icon.getBoundingClientRect().width),
  }))
}

// What gets past the button: a click its loading state stops never reaches the window.
async function countClicks(page: Page) {
  await page.evaluate(() => {
    const clicks: number[] = []
    Object.assign(window, { clicks })
    window.addEventListener('click', () => clicks.push(1))
  })
  return () => page.evaluate(() => (window as unknown as { clicks: number[] }).clicks.length)
}

function sidesOf(button: Locator) {
  return button.evaluate((element) => {
    const text = document.createRange()
    text.selectNodeContents(Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE) as Node)
    const { left, right } = text.getBoundingClientRect()
    const icon = element.querySelector('svg')?.getBoundingClientRect()
    return { iconLeft: icon?.left ?? 0, iconRight: icon?.right ?? 0, textLeft: left, textRight: right }
  })
}

test.describe('Button', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the button behaves the same at every width')

  test('is a native button of type button, with the theme ring on keyboard focus and no browser outline', async ({
    page,
  }) => {
    await page.goto(view('button-1'), { waitUntil: 'networkidle' })
    const button = page.getByRole('button', { name: 'Button' })

    await expect(button).toHaveJSProperty('tagName', 'BUTTON')
    await expect(button).toHaveAttribute('type', 'button')

    await page.keyboard.press('Tab')

    await expect(button).toBeFocused()
    await expect.poll(() => focusMarksOf(button)).toEqual({ outline: false, ring: true })
  })

  test('never zooms the page on a quick second tap, and draws no tap highlight of its own', async ({ page }) => {
    await page.goto(view('button-1'), { waitUntil: 'networkidle' })

    expect(
      await page
        .getByRole('button')
        .evaluate((button) => [
          getComputedStyle(button).touchAction,
          getComputedStyle(button).getPropertyValue('-webkit-tap-highlight-color'),
        ]),
    ).toEqual(['manipulation', 'rgba(0, 0, 0, 0)'])
  })

  test('draws each variant its own fill, text, border and shadow, and the three text variants apart on hover', async ({
    page,
  }) => {
    const looks: Record<string, string> = {}
    for (const example of [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 20, 24, 25]) {
      await page.goto(view(`button-${example}`), { waitUntil: 'networkidle' })
      looks[example] = await lookOf(page.locator('[data-slot="button"]').first())
    }

    expect(new Set(Object.values(looks)).size).toBe(12)
    expect([looks[7], looks[11]]).toEqual([looks[5], looks[5]])

    const hovered: Record<string, string> = {}
    for (const [example, name] of [
      [5, 'Cancel'],
      [7, 'Show more'],
      [11, 'Skip'],
    ] as const) {
      await page.goto(view(`button-${example}`), { waitUntil: 'networkidle' })
      const button = page.getByRole('button', { name })
      await button.hover()
      await page.waitForTimeout(300)
      hovered[name] = await button.evaluate(
        (element) => `${getComputedStyle(element).backgroundColor} ${getComputedStyle(element).textDecorationLine}`,
      )
    }

    expect(hovered['Cancel']).not.toMatch(/^rgba\(0, 0, 0, 0\)/)
    expect(hovered['Show more']).toBe('rgba(0, 0, 0, 0) underline')
    expect(hovered['Skip']).toBe('rgba(0, 0, 0, 0) none')
  })

  test('darkens a destructive, warning or success fill on hover in light mode, and dims each by one step in dark', async ({
    page,
  }) => {
    const fills: Record<string, (number | boolean)[]> = {}
    for (const theme of ['light', 'dark']) {
      await page.goto(view('button-8'), { waitUntil: 'networkidle' })
      await page.evaluate((scheme) => localStorage.setItem('theme', scheme), theme)
      for (const [example, name] of [
        [8, 'Delete project'],
        [9, 'Reset settings'],
        [24, 'Approve request'],
      ] as const) {
        await page.goto(view(`button-${example}`), { waitUntil: 'networkidle' })
        const button = page.getByRole('button', { name })
        const rest = await fillOf(button)
        await button.hover()
        await page.waitForTimeout(300)
        const hovered = await fillOf(button)
        fills[`${theme} ${name}`] = [rest.alpha, hovered.alpha, rest.light - hovered.light > 30]
      }
    }

    expect(fills).toEqual({
      'dark Approve request': [0.6, 0.45, false],
      'dark Delete project': [0.75, 0.6, false],
      'dark Reset settings': [0.6, 0.45, false],
      'light Approve request': [1, 1, true],
      'light Delete project': [1, 1, true],
      'light Reset settings': [1, 1, true],
    })
  })

  test('grows from small to large, and draws the three icon sizes square', async ({ page }) => {
    await page.goto(view('button-12'), { waitUntil: 'networkidle' })

    const heights = []
    for (const name of ['Small', 'Default', 'Large'])
      heights.push((await sizeOf(page.getByRole('button', { exact: true, name })))[1])
    const icons = []
    for (const name of ['Add, small', 'Add', 'Add, large'])
      icons.push(await sizeOf(page.getByRole('button', { exact: true, name })))

    expect(heights).toEqual([32, 36, 40])
    expect(icons).toEqual([
      [32, 32],
      [36, 36],
      [40, 40],
    ])
  })

  test('draws a link as a button; a disabled one is marked and dimmed, stays in the tab order, and goes nowhere', async ({
    page,
  }) => {
    await page.goto(view('button-2'), { waitUntil: 'networkidle' })
    const lakes = page.getByRole('link', { name: 'Lakes' })

    await expect(lakes).toHaveAttribute('aria-disabled', 'true')
    await expect(lakes).toHaveCSS('opacity', '0.5')

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(lakes).toBeFocused()
    await page.keyboard.press('Enter')
    await lakes.click({ force: true })

    expect(new URL(page.url()).hash).toBe('')

    await page.getByRole('link', { name: 'Ponds' }).click()

    expect(new URL(page.url()).hash).toBe('#ponds')
  })

  test('keeps the focus while it loads, lets no press past it, and takes presses again once done', async ({ page }) => {
    await page.goto(view('button-16'), { waitUntil: 'networkidle' })
    const save = page.getByRole('button', { name: 'Save' })
    const clicks = await countClicks(page)

    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    await expect(save).toHaveAttribute('aria-busy', 'true')
    await expect(save).toHaveAttribute('aria-disabled', 'true')
    await expect(save).toBeFocused()
    await expect(save.locator('.animate-spin')).toBeVisible()
    expect(await save.evaluate((button: HTMLButtonElement) => button.disabled)).toBe(false)

    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')

    expect(await clicks()).toBe(1)

    await expect(save).not.toHaveAttribute('aria-busy', 'true', { timeout: 4000 })
    await expect(save).toBeFocused()
    await page.keyboard.press('Enter')

    expect(await clicks()).toBe(2)
  })

  test('holds the spinner still for a reader who asks for reduced motion', async ({ page }) => {
    for (const [reducedMotion, animation] of [
      ['no-preference', 'spin'],
      ['reduce', 'none'],
    ] as const) {
      await page.emulateMedia({ reducedMotion })
      await page.goto(view('button-16'), { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: 'Save' }).click()

      await expect(page.locator('.animate-spin')).toHaveCSS('animation-name', animation)
    }
  })

  test('keeps the name of a collapsed button through its aria-label, and shows it in a tooltip in a row', async ({
    page,
  }) => {
    await page.goto(view('button-18'), { waitUntil: 'networkidle' })
    const inbox = page.getByRole('button', { name: 'Inbox' })

    await inbox.click()

    await expect(inbox).toHaveText('')
    expect(await sizeOf(inbox)).toEqual([36, 36])

    await page.goto(view('button-19'), { waitUntil: 'networkidle' })

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    await expect(page.getByRole('button', { name: 'Inbox' })).toBeFocused()
    await expect(page.getByRole('tooltip')).toHaveText('Inbox')

    await page.getByRole('button', { name: 'Show labels' }).click()

    await expect(page.getByRole('button', { name: 'Sent' })).toHaveText('Sent')
    await page.getByRole('button', { name: 'Sent' }).hover()
    await page.waitForTimeout(800)
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  })

  test('slides an expand icon in on hover and on keyboard focus alike, out of the name', async ({ page }) => {
    await page.goto(view('button-20'), { waitUntil: 'networkidle' })
    const back = page.getByRole('button', { name: 'Back' })
    const next = page.getByRole('button', { name: 'Next' })

    expect(await iconOf(back)).toEqual({ opacity: 0, width: 0 })

    await back.hover()
    await expect.poll(() => iconOf(back)).toEqual({ opacity: 1, width: 20 })

    await page.mouse.move(0, 0)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    await expect(next).toBeFocused()
    await expect.poll(() => iconOf(next)).toEqual({ opacity: 1, width: 20 })
  })

  test('keeps an expand icon hidden while only a group around the button is hovered', async ({ page }) => {
    // With no slide, the icon is already where it settles when it is read.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(view('button-20'), { waitUntil: 'networkidle' })
    const back = page.getByRole('button', { name: 'Back' })
    await back.evaluate((button) => button.parentElement?.classList.add('group'))

    const box = await back.boundingBox()
    await page.mouse.move((box?.x ?? 0) + (box?.width ?? 0) + 8, (box?.y ?? 0) + (box?.height ?? 0) / 2)

    expect(await page.evaluate(() => document.querySelector('.group:hover') !== null)).toBe(true)
    expect(await iconOf(back)).toEqual({ opacity: 0, width: 0 })
  })

  test('shows an expand icon without sliding for a reader who asks for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(view('button-20'), { waitUntil: 'networkidle' })

    await expect(page.getByRole('button', { name: 'Back' }).locator('span[aria-hidden="true"]')).toHaveCSS(
      'transition-property',
      'none',
    )
  })

  test('puts its icon at the start and its second icon at the end, an arrow turned to point the way the page reads', async ({
    page,
  }) => {
    await page.goto(view('button-17'), { waitUntil: 'networkidle' })
    const forward = page.getByRole('button', { name: 'Continue' })
    const ltr = await sidesOf(forward)

    expect(ltr.iconLeft).toBeGreaterThanOrEqual(ltr.textRight)
    expect(await turnOf(forward.locator('svg'))).toBe(0)

    await page.goto(view('button-21'), { waitUntil: 'networkidle' })
    const save = await sidesOf(page.getByRole('button', { name: 'حفظ' }))
    const previous = page.getByRole('button', { name: 'السابق' })
    const next = page.getByRole('button', { name: 'التالي' })
    const back = await sidesOf(previous)
    const on = await sidesOf(next)

    expect(save.iconLeft).toBeGreaterThanOrEqual(save.textRight)
    expect(back.iconLeft).toBeGreaterThanOrEqual(back.textRight)
    expect(on.iconRight).toBeLessThanOrEqual(on.textLeft)
    // A turned ChevronLeft points right, back the way a right-to-left page reads; a turned ChevronRight points on.
    await expect(previous.locator('svg')).toHaveClass(/lucide-chevron-left/)
    await expect(next.locator('svg')).toHaveClass(/lucide-chevron-right/)
    expect([await turnOf(previous.locator('svg')), await turnOf(next.locator('svg'))]).toEqual([180, 180])
  })

  test('fades and scales a motion button in from nothing', async ({ page }) => {
    const framesOf = await recordOpacities(page, '[data-slot="button"]')
    await page.goto(view('button-22'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1])

    const frames = await framesOf()

    expect(frames[0]).toEqual([0, 0, 0, 0, 0, 0])
    expect(frames.flat().some((opacity) => opacity > 0 && opacity < 1)).toBe(true)
  })

  test('shows a motion button in one jump for a reader who asks for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const framesOf = await recordOpacities(page, '[data-slot="button"]')
    await page.goto(view('button-22'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1])

    expect((await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })

  test('keeps the focus on a loading motion button, and the name of a collapsed one', async ({ page }) => {
    await page.goto(view('button-22'), { waitUntil: 'networkidle' })
    const submit = page.getByRole('button', { name: 'Submit' })

    await submit.focus()
    await page.keyboard.press('Enter')

    await expect(submit).toHaveAttribute('aria-busy', 'true')
    await expect(submit).toBeFocused()
    await expect(submit).not.toHaveAttribute('aria-busy', 'true', { timeout: 4000 })
    await expect(submit).toBeFocused()

    const sidebar = page.getByRole('button', { name: 'Sidebar' })
    await sidebar.click()

    await expect(sidebar).toHaveText('')
    await expect(sidebar).toHaveAccessibleName('Sidebar')
  })

  test('draws a motion button onto a link inside a span, the disabled link going nowhere', async ({ page }) => {
    await page.goto(view('button-23'), { waitUntil: 'networkidle' })
    const lakes = page.getByRole('link', { name: 'Lakes' })

    await expect(lakes).toHaveAttribute('data-slot', 'button')
    await expect(lakes).toHaveAttribute('aria-disabled', 'true')
    expect(await lakes.evaluate((link) => link.parentElement?.tagName)).toBe('SPAN')

    await lakes.click({ force: true })

    expect(new URL(page.url()).hash).toBe('')

    await page.getByRole('link', { name: 'Ponds' }).click()

    expect(new URL(page.url()).hash).toBe('#ponds')
  })
})
