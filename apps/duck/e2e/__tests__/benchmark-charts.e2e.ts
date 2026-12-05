import { expect, test } from '@playwright/test'

const PAGES = ['accordion', 'alert-dialog', 'avatar', 'calendar']

test.describe('Benchmark charts', () => {
  for (const name of PAGES) {
    test(`draws every bar with room to read on the ${name} page, each name and figure whole, in a preview that never scrolls and keeps clear of its toolbar`, async ({
      page,
    }) => {
      await page.goto(`/duck-primitives/api/${name}`, { waitUntil: 'networkidle' })
      const charts = page.locator('figure .recharts-surface')
      await charts.first().scrollIntoViewIfNeeded()
      await expect(charts).toHaveCount(4)
      await expect
        .poll(() =>
          charts.evaluateAll((surfaces) =>
            surfaces.every((surface) => {
              const texts = Array.from(surface.querySelectorAll('text'), (text) => text.textContent ?? '')
              return texts.length > 0 && texts.filter((text) => / (KB|ms)$/.test(text)).length * 2 === texts.length
            }),
          ),
        )
        .toBe(true)

      const cut = await charts.evaluateAll((surfaces) =>
        surfaces.flatMap((surface) => {
          const box = surface.getBoundingClientRect()
          return Array.from(surface.querySelectorAll('text'))
            .filter((text) => {
              const label = text.getBoundingClientRect()
              return label.left < box.left || label.right > box.right
            })
            .map((text) => text.textContent)
        }),
      )

      const longest = await charts.evaluateAll((surfaces) =>
        surfaces.map((surface) =>
          Math.max(
            0,
            ...Array.from(surface.querySelectorAll('.recharts-bar-rectangle'), (bar) =>
              Math.round(bar.getBoundingClientRect().width),
            ),
          ),
        ),
      )

      const preview = page.locator('.preview').filter({ has: charts.first() })
      const scrolls = await preview.evaluate(
        (box) => box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight,
      )
      const underToolbar = await preview.evaluate((box) => {
        const toolbar = box.parentElement?.querySelector(':scope > [data-slot="button-group"]')?.getBoundingClientRect()
        return Array.from(box.querySelectorAll('figcaption span, text, p'))
          .filter((node) => {
            const rect = node.getBoundingClientRect()
            return (
              toolbar !== undefined &&
              rect.top < toolbar.bottom &&
              rect.bottom > toolbar.top &&
              rect.left < toolbar.right &&
              rect.right > toolbar.left
            )
          })
          .map((node) => node.textContent)
      })

      expect(cut).toEqual([])
      expect(scrolls).toBe(false)
      expect(underToolbar).toEqual([])
      expect(longest.filter((width) => width < 48)).toEqual([])
    })
  }
})
