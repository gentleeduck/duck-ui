import { expect, type Locator, type Page, test } from '@playwright/test'
import { focusMarksOf, view } from '../measure'
import { openDocsPage } from '../pages'

// The colour a theme class paints, so a component is held to the theme rather than to itself.
function colourOf(page: Page, className: string) {
  return page.evaluate((className) => {
    const probe = document.createElement('div')
    probe.className = className
    document.body.append(probe)
    const colour = getComputedStyle(probe).borderTopColor
    probe.remove()
    return colour
  }, className)
}

function outlineOf(target: Locator) {
  return target.evaluate((el) => getComputedStyle(el).borderTopColor)
}

// Every frame of the tick for 400ms from now, with the state the box showed in that frame.
function tickFramesOf(input: Locator) {
  return input.evaluate(
    (el) =>
      new Promise<{ checked?: string; opacity: number; scale: number }[]>((resolve) => {
        const frames: { checked?: string; opacity: number; scale: number }[] = []
        const start = performance.now()
        const read = () => {
          const tick = getComputedStyle(el, '::after')
          frames.push({
            checked: (el as HTMLElement).dataset.checked,
            opacity: Number(tick.opacity),
            scale: tick.scale === 'none' ? 1 : Number.parseFloat(tick.scale),
          })
          if (performance.now() - start < 400) requestAnimationFrame(read)
          else resolve(frames)
        }
        requestAnimationFrame(read)
      }),
  )
}

test.describe('A mixed checkbox', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the animation does not change with the width')

  const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0)

  test('fills its box as a checked box fills in the dark theme too, so its dash shows', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(view('data-table-1'), { waitUntil: 'networkidle' })
    const row = page.getByRole('checkbox', { name: 'Select row' }).first()
    const fill = (box: Locator) => box.evaluate((el) => getComputedStyle(el).backgroundColor)

    await row.click()
    await settled(page)

    expect(await fill(page.getByRole('checkbox', { name: 'Select all' }))).toBe(await fill(row))
  })

  test('shows no tick as it empties, and grows its tick in from nothing as it fills', async ({ page }) => {
    await page.goto(view('data-table-1'), { waitUntil: 'networkidle' })
    const all = page.getByRole('checkbox', { name: 'Select all' })
    const row = page.getByRole('checkbox', { name: 'Select row' }).first()
    await row.click()
    await settled(page)

    const emptying = tickFramesOf(all)
    await row.click()
    const empty = (await emptying).filter((frame) => frame.checked === 'false')
    await row.click()
    await settled(page)
    const filling = tickFramesOf(all)
    await all.click()
    const full = (await filling).filter((frame) => frame.checked === 'true')

    expect([
      Math.max(...empty.map((frame) => frame.opacity)),
      Math.round(Math.min(...full.map((frame) => frame.scale)) * 10) / 10,
      full.at(-1),
    ]).toEqual([0, 0, { checked: 'true', opacity: 1, scale: 1 }])
  })
})

test.describe('Checkers', () => {
  for (const name of ['checkbox', 'radio-group', 'switch']) {
    test(`fits every example on the ${name} page inside its preview, clear of its toolbar, and never scrolls`, async ({
      page,
    }) => {
      await openDocsPage(page, `/duck-ui/components/${name}`)

      const crowded = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.preview'))
          .filter((preview) => {
            const frame = preview.getBoundingClientRect()
            const toolbar = preview.parentElement
              ?.querySelector(':scope > [data-slot="button-group"]')
              ?.getBoundingClientRect()
            const parts = Array.from(preview.querySelectorAll('*'))
              .filter(
                (part) =>
                  part.matches('input:not([aria-hidden="true"]), button, [data-slot="switch"]') ||
                  Array.from(part.childNodes).some(
                    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
                  ),
              )
              .map((part) => part.getBoundingClientRect())
              .filter((box) => box.width > 0)
            const outside = parts.some((box) => box.left < frame.left - 0.5 || box.right > frame.right + 0.5)
            const under = parts.some(
              (box) =>
                toolbar !== undefined &&
                box.top < toolbar.bottom &&
                box.bottom > toolbar.top &&
                box.left < toolbar.right &&
                box.right > toolbar.left,
            )
            return (
              outside ||
              under ||
              preview.scrollWidth > preview.clientWidth ||
              preview.scrollHeight > preview.clientHeight
            )
          })
          .map((preview) => preview.parentElement?.querySelector('a[href*="/view/"]')?.getAttribute('href')),
      )

      expect(crowded).toEqual([])
    })
  }

  test('shows every radio a form refused in the destructive colour, under a pointer', async ({ page }) => {
    await page.goto(view('radio-group-2'), { waitUntil: 'networkidle' })
    const radios = page.getByRole('radio')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(radios.first()).toHaveAttribute('aria-invalid', 'true')
    const destructive = await colourOf(page, 'border-destructive')
    await expect
      .poll(() =>
        radios.evaluateAll((items) =>
          items.map((item) => [getComputedStyle(item).borderTopColor, getComputedStyle(item).cursor]),
        ),
      )
      .toEqual([0, 1, 2].map(() => [destructive, 'pointer']))
  })

  test('outlines a motion switch as a switch is outlined, and in primary once on', async ({ page }) => {
    await page.goto(view('switch-7'), { waitUntil: 'networkidle' })
    const track = page.locator('[data-slot="switch"]')

    expect(await outlineOf(track)).toBe(await colourOf(page, 'border-muted-foreground/70'))

    await page.getByRole('switch').click()

    await expect.poll(() => outlineOf(track)).toBe(await colourOf(page, 'border-primary'))
  })

  test('outlines a motion switch a form refused in the destructive colour', async ({ page }) => {
    await page.goto(view('switch-7'), { waitUntil: 'networkidle' })
    const track = page.locator('[data-slot="switch"]')

    await page.getByRole('switch').evaluate((input) => input.setAttribute('aria-invalid', 'true'))

    await expect.poll(() => outlineOf(track)).toBe(await colourOf(page, 'border-destructive'))
  })

  test('rings a motion switch reached by Tab, and not one clicked', async ({ page }) => {
    await page.goto(view('switch-7'), { waitUntil: 'networkidle' })
    const track = page.locator('[data-slot="switch"]')
    const input = page.getByRole('switch')

    await input.click()

    await expect(input).toBeFocused()
    expect((await focusMarksOf(track)).ring).toBe(false)

    await page.reload({ waitUntil: 'networkidle' })
    for (let press = 0; press < 20 && !(await input.evaluate((el) => el === document.activeElement)); press++) {
      await page.keyboard.press('Tab')
    }

    await expect(input).toBeFocused()
    expect((await focusMarksOf(track)).ring).toBe(true)
  })

  test('turns a form switch on with no warning of an input changing from uncontrolled', async ({ page }) => {
    const warnings: string[] = []
    page.on('console', (message) => {
      if (/uncontrolled/i.test(message.text())) warnings.push(message.text())
    })
    await page.goto(view('switch-2'), { waitUntil: 'networkidle' })
    const marketing = page.getByRole('switch', { name: 'Marketing emails' })

    await marketing.click()

    await expect(marketing).toBeChecked()
    expect(warnings).toEqual([])
  })

  test('sets the settings of a switch form one field-group gap apart', async ({ page }) => {
    await page.goto(view('switch-2'), { waitUntil: 'networkidle' })

    const gaps = await page.locator('[data-slot="field-group"] > [data-slot="field"]').evaluateAll((fields) =>
      fields.slice(1).map((field, index) => {
        const before = fields[index]?.getBoundingClientRect().bottom ?? 0
        return Math.round(field.getBoundingClientRect().top - before)
      }),
    )

    expect(gaps).toEqual([16])
  })
})
