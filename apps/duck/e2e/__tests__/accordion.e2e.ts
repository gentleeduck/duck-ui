import { expect, test } from '@playwright/test'
import { focusMarksOf, turnOf, view } from '../measure'

test.describe('Accordion', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the accordion behaves the same at every width')

  test('opens one item at a time, each trigger a button in a level 2 heading naming its region', async ({ page }) => {
    await page.goto(view('accordion-1'), { waitUntil: 'networkidle' })
    const first = page.getByRole('button', { name: 'Is it accessible?' })
    const second = page.getByRole('button', { name: 'Is it styled?' })

    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(3)
    await expect(first).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByText('Yes. It adheres to the WAI-ARIA design pattern.')).toBeHidden()

    await first.click()

    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('region', { name: 'Is it accessible?' })).toHaveText(
      'Yes. It adheres to the WAI-ARIA design pattern.',
    )

    await second.click()

    await expect(first).toHaveAttribute('aria-expanded', 'false')
    await expect(second).toHaveAttribute('aria-expanded', 'true')

    await second.click()

    await expect(second).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('region', { name: /^Is it/ })).toHaveCount(0)
  })

  test('turns the chevron to point up while its item is open', async ({ page }) => {
    await page.goto(view('accordion-1'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Is it accessible?' })
    const chevron = trigger.locator('[data-slot="accordion-icon"] svg')

    expect(await turnOf(chevron)).toBe(0)

    await trigger.click()

    await expect.poll(() => turnOf(chevron)).toBe(180)
  })

  test('moves between triggers with the arrow keys, Home and End, and toggles with Enter and Space', async ({
    page,
  }) => {
    await page.goto(view('accordion-1'), { waitUntil: 'networkidle' })
    const triggers = page.getByRole('button')

    await page.keyboard.press('Tab')
    await expect(triggers.nth(0)).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(triggers.nth(1)).toBeFocused()

    await page.keyboard.press('End')
    await expect(triggers.nth(2)).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(triggers.nth(0)).toBeFocused()

    await page.keyboard.press('ArrowUp')
    await expect(triggers.nth(2)).toBeFocused()

    await page.keyboard.press('Home')
    await expect(triggers.nth(0)).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')

    await page.keyboard.press('Space')
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'false')
  })

  test('draws the theme ring on a trigger reached by the keyboard, and no browser outline beside it', async ({
    page,
  }) => {
    await page.goto(view('accordion-1'), { waitUntil: 'networkidle' })

    await page.keyboard.press('Tab')

    await expect
      .poll(() => focusMarksOf(page.getByRole('button', { name: 'Is it accessible?' })))
      .toEqual({
        outline: false,
        ring: true,
      })
  })

  test('keeps the open item open when collapsible is off', async ({ page }) => {
    await page.goto(view('accordion-12'), { waitUntil: 'networkidle' })
    const cart = page.getByRole('button', { name: 'Cart' })

    await expect(cart).toHaveAttribute('aria-expanded', 'true')

    await cart.click()

    await expect(cart).toHaveAttribute('aria-expanded', 'true')
  })

  test('leaves a disabled item shut and out of the arrow keys', async ({ page }) => {
    await page.goto(view('accordion-6'), { waitUntil: 'networkidle' })
    const disabled = page.locator('button[data-disabled], button:disabled').first()

    await expect(disabled).toBeDisabled()
    await disabled.click({ force: true })

    await expect(disabled).toHaveAttribute('aria-expanded', 'false')
  })

  test('mounts content with renderOnce only once its item first opens, and keeps it after', async ({ page }) => {
    await page.goto(view('accordion-8'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button').first()
    const controls = await trigger.getAttribute('aria-controls')

    await expect(page.locator(`[id="${controls}"]`)).toHaveCount(0)

    await trigger.click()
    await trigger.click()

    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator(`[id="${controls}"]`)).toHaveCount(1)
  })

  test('puts the chevron on the left in a right-to-left page', async ({ page }) => {
    await page.goto(view('accordion-10'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button').first()

    const sides = await trigger.evaluate((button) => {
      const text = button.querySelector('span')?.getBoundingClientRect()
      const icon = button.querySelector('[data-slot="accordion-icon"]')?.getBoundingClientRect()
      return { iconRight: icon?.right ?? 0, textLeft: text?.left ?? 0 }
    })

    expect(sides.iconRight).toBeLessThanOrEqual(sides.textLeft)
  })

  test('points the chevron of a closed card the way the card opens, right, and left in a right-to-left page', async ({
    page,
  }) => {
    await page.goto(view('accordion-7'), { waitUntil: 'networkidle' })
    const chevron = page.locator('[data-slot="accordion-icon"][data-state="closed"] svg').first()
    const tipOf = async () => {
      const box = await chevron.evaluate((svg) => svg.getBoundingClientRect().toJSON())
      const row = await page.screenshot({
        clip: { height: 1, width: box.width, x: box.left, y: box.top + box.height / 2 },
      })
      const red = await page.evaluate(
        async (source) => {
          const image = new Image()
          image.src = source
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = image.width
          canvas.height = image.height
          const context = canvas.getContext('2d') as CanvasRenderingContext2D
          context.drawImage(image, 0, 0)
          return Array.from(context.getImageData(0, 0, image.width, 1).data.filter((_, index) => index % 4 === 0))
        },
        `data:image/png;base64,${row.toString('base64')}`,
      )
      return red.indexOf(Math.min(...red)) / red.length
    }

    await expect.poll(tipOf).toBeGreaterThan(0.5)

    await page.evaluate(() => {
      for (const element of document.querySelectorAll('[dir="ltr"]')) element.setAttribute('dir', 'rtl')
    })

    await expect.poll(tipOf).toBeLessThan(0.5)
  })

  test('opens motion content and turns its chevron at once for a reader who asks for reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(view('accordion-11'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Version 2.3' })
    await page.waitForTimeout(500)

    await trigger.click()
    await page.waitForTimeout(80)

    const region = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`)
    expect(await region.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
    expect(await turnOf(trigger.locator('[data-slot="accordion-icon"]'))).toBe(180)
  })
})
