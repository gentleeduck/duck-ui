import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'
import { openDocsPage } from '../pages'

const EXAMPLES = [
  'single',
  'range',
  'range-length',
  'multi',
  'multi-cap',
  'multi-range',
  'bounds',
  'read-only',
  'invalid',
  'views',
  'week-numbers',
  'rtl',
  'persian',
  'systems',
  'weekday-names',
  'fixed-weeks',
  'today',
  'controlled',
  'events',
  'in-popover',
]

async function open(page: Page, example: string) {
  await page.goto(view(`calendar-${example}`), { waitUntil: 'networkidle' })
  if (example === 'in-popover') await page.getByRole('button', { name: 'Pick a date' }).click()
  await expect(page.locator('[data-slot="calendar-day"]').first()).toBeVisible()
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))
}

test.describe('Calendar primitive examples', () => {
  for (const example of EXAMPLES) {
    test(`fits the ${example} example to its months, inside the page, with every part inside its calendar`, async ({
      page,
    }) => {
      await open(page, example)

      const layout = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>('[data-slot="calendar"]'), (root) => {
          const box = root.getBoundingClientRect()
          const style = getComputedStyle(root)
          const frame = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'] as const
          const viewports = Array.from(root.querySelectorAll('[data-slot="calendar-viewport"]'), (viewport) =>
            viewport.getBoundingClientRect(),
          )
          const parts = root.querySelectorAll(
            '[data-slot="calendar-nav"] button, [data-slot="calendar-header"], [data-slot="calendar-grid"], [data-slot="calendar-weekday"], [data-slot="calendar-day"]:not([data-hidden])',
          )
          return {
            outside: Array.from(parts).filter((part) => {
              const rect = part.getBoundingClientRect()
              return rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom
            }).length,
            pageFits: box.left >= 0 && box.right <= document.documentElement.clientWidth,
            spare: Math.round(
              box.width -
                frame.reduce((sum, side) => sum + Number.parseFloat(style[side]), 0) -
                (Math.max(...viewports.map((viewport) => viewport.right)) -
                  Math.min(...viewports.map((viewport) => viewport.left))),
            ),
          }
        }),
      )
      const scrolls = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      )

      expect(layout.length).toBeGreaterThan(0)
      expect(layout).toEqual(layout.map(() => ({ outside: 0, pageFits: true, spare: 0 })))
      expect(scrolls).toBe(false)
    })
  }

  test('fits every example on the calendar page inside its preview, clear of its toolbar, and never scrolls', async ({
    page,
  }) => {
    await openDocsPage(page, '/duck-primitives/api/calendar')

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

  test('draws the frame of the invalid example in the colour of its error, as an invalid field is', async ({
    page,
  }) => {
    await open(page, 'invalid')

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

  test('pages the range example by both months with the buttons over its names', async ({ page }) => {
    await open(page, 'range')

    await page.getByRole('button', { name: 'Go to next month' }).click({ timeout: 5000 })
    await expect(page.locator('[data-slot="calendar-header"]')).toHaveText('May 2026')
    await page.getByRole('button', { name: 'Go to previous month' }).click({ timeout: 5000 })
    await expect(page.locator('[data-slot="calendar-header"]')).toHaveText('March 2026')
  })

  test('names each month of the range example over its own grid, side by side or one over the other', async ({
    page,
  }) => {
    await open(page, 'range')

    const months = await page.evaluate(() => {
      const root = document.querySelector('[data-slot="calendar"]') as HTMLElement
      const grids = Array.from(root.querySelectorAll('[data-slot="calendar-grid"]'), (grid) =>
        grid.getBoundingClientRect(),
      )
      const captions = ['March 2026', 'April 2026'].map((text) => ({
        box: (
          Array.from(root.querySelectorAll('*')).find(
            (node) => node.childElementCount === 0 && node.textContent === text,
          ) as HTMLElement
        ).getBoundingClientRect(),
        text,
      }))
      return grids.map((grid, index) => {
        const caption = captions[index]
        const middle = caption ? (caption.box.left + caption.box.right) / 2 : Number.NaN
        const top = caption?.box.bottom ?? Number.POSITIVE_INFINITY
        return {
          above:
            top <= grid.top && !grids.some((other) => other !== grid && other.top >= top && other.bottom <= grid.top),
          over: middle > grid.left && middle < grid.right,
          text: caption?.text,
        }
      })
    })

    expect(months).toEqual([
      { above: true, over: true, text: 'March 2026' },
      { above: true, over: true, text: 'April 2026' },
    ])
  })
})
