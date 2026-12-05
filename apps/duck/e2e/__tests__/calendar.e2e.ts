import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'

const examples = (name: string) =>
  readdirSync(fileURLToPath(new URL(`../../../../packages/registry-examples/src/${name}`, import.meta.url)))
    .map((file) => file.replace(/\.tsx$/, ''))
    .sort((a, b) => Number(a.split('-').at(-1)) - Number(b.split('-').at(-1)))

const EXAMPLES = examples('calendar')

const PICKERS = examples('date-picker')

async function open(page: Page, example: string) {
  await page.goto(view(example), { waitUntil: 'networkidle' })
  const day = page.locator('[data-slot="calendar-day"]:visible').first()
  if (!(await day.isVisible())) await page.locator('button:visible').first().click()
  await expect(day).toBeVisible()
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))
}

test.describe('Calendar examples', () => {
  for (const example of EXAMPLES) {
    test(`fits the ${example} example inside the page, with every part inside its calendar`, async ({ page }) => {
      await open(page, example)

      const layout = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>('[data-slot="calendar"]'), (root) => {
          const box = root.getBoundingClientRect()
          const parts = root.querySelectorAll(
            '[data-slot="calendar-nav-button"], [data-slot="calendar-header"], [data-slot="calendar-grid"], [data-slot="calendar-weekday"], [data-slot="calendar-day"]:not([data-hidden])',
          )
          return {
            outside: Array.from(parts).filter((part) => {
              const rect = part.getBoundingClientRect()
              return rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom
            }).length,
            pageFits: box.left >= 0 && box.right <= document.documentElement.clientWidth,
          }
        }),
      )
      const scrolls = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      )

      expect(layout.length).toBeGreaterThan(0)
      expect(layout).toEqual(layout.map(() => ({ outside: 0, pageFits: true })))
      expect(scrolls).toBe(false)
    })
  }

  test('fits every example on the calendar page inside its preview, clear of its toolbar, and never scrolls', async ({
    page,
  }) => {
    await page.goto('/duck-ui/components/calendar', { waitUntil: 'networkidle' })

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview'))
        .filter((preview) => preview.querySelector('[data-slot="calendar"]'))
        .filter((preview) => {
          const toolbar = preview.parentElement
            ?.querySelector(':scope > [data-slot="button-group"]')
            ?.getBoundingClientRect()
          const under = Array.from(preview.querySelectorAll('[data-slot="calendar"]')).some((root) => {
            const box = root.getBoundingClientRect()
            return (
              toolbar !== undefined &&
              box.top < toolbar.bottom &&
              box.bottom > toolbar.top &&
              box.left < toolbar.right &&
              box.right > toolbar.left
            )
          })
          return under || preview.scrollWidth > preview.clientWidth || preview.scrollHeight > preview.clientHeight
        })
        .map((preview) => {
          const headings = Array.from(document.querySelectorAll('h2, h3')).filter(
            (heading) => heading.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING,
          )
          return headings.at(-1)?.textContent
        }),
    )

    expect(crowded).toEqual([])
  })

  test('draws the frame of an invalid calendar in the colour of its error, as an invalid field is', async ({
    page,
  }) => {
    await open(page, 'calendar-30')

    const colours = await page.evaluate(() => {
      const root = document.querySelector('[data-slot="calendar"]') as HTMLElement
      const error = document.getElementById(root.getAttribute('aria-describedby') ?? '') as HTMLElement
      const style = getComputedStyle(root)
      return [style.borderTopColor, style.borderRightColor, style.borderBottomColor, style.borderLeftColor].map(
        (border) => border === getComputedStyle(error).color,
      )
    })

    expect(colours).toEqual([true, true, true, true])
  })

  test('pages the calendar-20 example by both months with the buttons over its names', async ({ page }) => {
    await open(page, 'calendar-20')
    const name = (offset: number) => {
      const today = new Date()
      return new Date(today.getFullYear(), today.getMonth() + offset, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    }
    const header = page.locator('[data-slot="calendar-header"]')

    await page.getByRole('button', { name: 'Go to next month' }).click({ timeout: 5000 })
    await expect(header).toHaveText(name(2))
    await page.getByRole('button', { name: 'Go to previous month' }).click({ timeout: 5000 })
    await expect(header).toHaveText(name(0))
  })

  for (const example of [...PICKERS, 'dialog-9']) {
    test(`opens the calendar of the ${example} example whole inside the window, with every part inside it`, async ({
      page,
    }) => {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.locator('[data-slot="popover-trigger"]:visible, [data-slot="dialog-trigger"]:visible').first().click()
      if (example === 'dialog-9') await page.getByRole('button', { name: /Access until/ }).click()
      await expect(page.locator('[data-slot="popover-content"] [data-slot="calendar-day"]').first()).toBeVisible()
      await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))

      const layout = await page.evaluate(() => {
        const popup = document.querySelector('[data-slot="popover-content"][data-state="open"]') as HTMLElement
        const box = popup.getBoundingClientRect()
        const root = popup.querySelector('[data-slot="calendar"]') as HTMLElement
        const frame = root.getBoundingClientRect()
        const parts = root.querySelectorAll(
          '[data-slot="calendar-nav-button"], [data-slot="calendar-header"], [data-slot="calendar-grid"], [data-slot="calendar-weekday"], [data-slot="calendar-day"]:not([data-hidden])',
        )
        return {
          inWindow:
            box.left >= 0 &&
            box.top >= 0 &&
            box.right <= document.documentElement.clientWidth &&
            box.bottom <= innerHeight,
          outside: Array.from(parts).filter((part) => {
            const rect = part.getBoundingClientRect()
            return (
              rect.left < frame.left || rect.right > frame.right || rect.top < frame.top || rect.bottom > frame.bottom
            )
          }).length,
          pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          popupScrolls: popup.scrollWidth > popup.clientWidth || popup.scrollHeight > popup.clientHeight,
        }
      })

      expect(layout).toEqual({ inWindow: true, outside: 0, pageScrolls: false, popupScrolls: false })
    })
  }

  for (const example of ['calendar-2', 'date-picker-8', 'dialog-9']) {
    test(`shows the whole year list of the ${example} example, in a month of four weeks too`, async ({ page }) => {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.locator('[data-slot="popover-trigger"]:visible, [data-slot="dialog-trigger"]:visible').first().click()
      if (example === 'dialog-9') await page.getByRole('button', { name: /Access until/ }).click()
      const [month, year] = [0, 1].map((n) => page.locator('[data-slot="calendar"] button[aria-expanded]').nth(n))
      const item = (name: string) =>
        page.locator('[data-slot="calendar-dropdown-item"]', { hasText: new RegExp(`^${name}$`) })
      const list = page
        .locator('[data-state="open"]')
        .filter({ has: page.locator('[data-slot="calendar-dropdown-item"]') })

      await month?.click()
      await page
        .locator('.overflow-y-auto:has([data-slot="calendar-dropdown-item"])')
        .last()
        .evaluate((element) => element.scrollTo({ top: 0 }))
      await item('Feb').click()
      await year?.click()
      await item('2026').click()
      await year?.click()
      await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))

      const shown = await list.last().evaluate((element) => {
        const box = element.getBoundingClientRect()
        let cutBy = 0
        for (
          let parent = element.parentElement;
          parent && parent !== document.documentElement;
          parent = parent.parentElement
        ) {
          if (!/(hidden|auto|scroll|clip)/.test(getComputedStyle(parent).overflowY)) continue
          const frame = parent.getBoundingClientRect()
          cutBy = Math.max(cutBy, box.bottom - frame.bottom, frame.top - box.top)
        }
        const popup = document.querySelector('[data-slot="calendar"]')?.closest('[data-slot="popover-content"]')
        return {
          cutBy: Math.round(cutBy),
          inWindow: box.top >= 0 && box.bottom <= innerHeight,
          popupScrolls: popup ? popup.scrollHeight > popup.clientHeight : null,
        }
      })

      expect(shown).toEqual({ cutBy: 0, inWindow: true, popupScrolls: false })
    })
  }

  test('fits every example on the date picker page inside its preview, clear of its toolbar', async ({ page }) => {
    await page.goto('/duck-ui/components/date-picker', { waitUntil: 'networkidle' })

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview'))
        .filter((preview) => {
          const toolbar = preview.parentElement
            ?.querySelector(':scope > [data-slot="button-group"]')
            ?.getBoundingClientRect()
          const under = Array.from(preview.querySelectorAll('button, input')).some((control) => {
            const box = control.getBoundingClientRect()
            return (
              toolbar !== undefined &&
              box.width > 0 &&
              box.top < toolbar.bottom &&
              box.bottom > toolbar.top &&
              box.left < toolbar.right &&
              box.right > toolbar.left
            )
          })
          return under || preview.scrollWidth > preview.clientWidth || preview.scrollHeight > preview.clientHeight
        })
        .map((preview) => {
          const headings = Array.from(document.querySelectorAll('h2, h3')).filter(
            (heading) => heading.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING,
          )
          return headings.at(-1)?.textContent
        }),
    )

    expect(crowded).toEqual([])
  })

  test('opens the date-picker-8 motion calendar with no scrollbar flashing in it, holding its height', async ({
    page,
  }) => {
    await page.goto(view('date-picker-8'), { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      const frames: { height: number; scrolls: boolean }[] = []
      Object.assign(window, { frames_: frames })
      const started = performance.now()
      const record = () => {
        const popup = document.querySelector<HTMLElement>('[data-slot="popover-content"]')
        if (popup)
          frames.push({
            height: popup.offsetHeight,
            scrolls: popup.scrollHeight > popup.clientHeight || popup.scrollWidth > popup.clientWidth,
          })
        if (performance.now() - started < 1500) requestAnimationFrame(record)
      }
      requestAnimationFrame(record)
    })
    await page.locator('#motion-date').click()
    await page.waitForTimeout(1500)

    const frames = await page.evaluate(
      () => (window as unknown as { frames_: { height: number; scrolls: boolean }[] }).frames_,
    )

    expect(frames.length).toBeGreaterThan(10)
    expect({
      heights: new Set(frames.map((frame) => frame.height)).size,
      scrolls: frames.some((frame) => frame.scrolls),
    }).toEqual({ heights: 1, scrolls: false })
  })

  test('draws every button on the date picker page wide enough for its text, a form field too', async ({ page }) => {
    await page.goto('/duck-ui/components/date-picker', { waitUntil: 'networkidle' })
    for (const preview of await page.locator('.preview').all()) await preview.scrollIntoViewIfNeeded()

    const cut = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('.preview button'))
        .filter((button) => button.getClientRects().length > 0 && button.scrollWidth > button.clientWidth)
        .map((button) => button.id || button.textContent?.trim()),
    )

    expect(cut).toEqual([])
  })

  for (const example of ['calendar-6', 'calendar-20']) {
    test(`names each month of the ${example} example over its own grid, side by side or one over the other`, async ({
      page,
    }) => {
      await open(page, example)

      const months = await page.evaluate(() => {
        const root = document.querySelector('[data-slot="calendar"]') as HTMLElement
        const grids = Array.from(root.querySelectorAll('[data-slot="calendar-grid"]'), (grid) =>
          grid.getBoundingClientRect(),
        )
        const captions = Array.from(root.querySelectorAll('*'))
          .filter((node) => node.childElementCount === 0 && /^[A-Z][a-z]+ \d{4}$/.test(node.textContent ?? ''))
          .map((node) => node.getBoundingClientRect())
        return grids.map((grid, index) => {
          const caption = captions[index]
          const middle = caption ? (caption.left + caption.right) / 2 : Number.NaN
          const top = caption?.bottom ?? Number.POSITIVE_INFINITY
          return {
            above:
              top <= grid.top && !grids.some((other) => other !== grid && other.top >= top && other.bottom <= grid.top),
            over: middle > grid.left && middle < grid.right,
          }
        })
      })

      expect(months).toEqual([
        { above: true, over: true },
        { above: true, over: true },
      ])
    })
  }
})
