import { expect, test } from '@playwright/test'
import { view } from '../measure'
import { openDocsPage } from '../pages'

test.describe('Chart examples', () => {
  test('fits every example on the chart page inside its preview, clear of its toolbar, and never scrolls', async ({
    page,
  }) => {
    await openDocsPage(page, '/duck-ui/components/chart')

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
                part.matches('[data-slot="chart-container"], [data-card], button, .recharts-rectangle') ||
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
            outside || under || preview.scrollWidth > preview.clientWidth || preview.scrollHeight > preview.clientHeight
          )
        })
        .map((preview) => preview.parentElement?.querySelector('a[href*="/view/"]')?.getAttribute('href')),
    )

    expect(crowded).toEqual([])
  })

  for (const example of ['chart-1', 'chart-13']) {
    test(`fills its page with the interactive chart of the ${example} example, and draws it`, async ({ page }) => {
      await page.goto(view(example), { waitUntil: 'networkidle' })

      const sizes = await page.evaluate(() => {
        const room = document.querySelector('main') as HTMLElement
        const style = getComputedStyle(room)
        return {
          card: Math.round((document.querySelector('[data-card]') as HTMLElement).getBoundingClientRect().width),
          drawn: (document.querySelector('svg.recharts-surface')?.getBoundingClientRect().width ?? 0) > 0,
          room: Math.round(
            room.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight),
          ),
        }
      })

      expect(sizes).toEqual({ card: sizes.room, drawn: true, room: sizes.room })
    })
  }

  test('colours every indicator of the tooltip anatomy from the theme', async ({ page }) => {
    await page.goto(view('chart-11'), { waitUntil: 'networkidle' })

    const indicators = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[style*="--color-bg"]'), (indicator) => {
        const style = getComputedStyle(indicator)
        return style.borderTopStyle === 'dashed' ? style.borderTopColor : style.backgroundColor
      }),
    )

    expect(indicators.length).toBeGreaterThan(0)
    expect(indicators.filter((colour) => colour === 'rgba(0, 0, 0, 0)')).toEqual([])
  })

  test('rounds only the outer ends of a stack, where the two series meet square', async ({ page }) => {
    await page.goto(view('chart-12'), { waitUntil: 'networkidle' })

    const rounded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.recharts-bar'), (bar) => [
        ...new Set(
          Array.from(bar.querySelectorAll<SVGPathElement>('.recharts-bar-rectangle path'), (path) => {
            const box = path.getBBox()
            const ends = Array.from(
              path.getAttribute('d')?.matchAll(/A\s*[\d.]+,\s*[\d.]+,\s*0,\s*0,\s*\d,\s*[-\d.]+,\s*([-\d.]+)/g) ?? [],
              ([, y]) => Number(y),
            )
            const top = ends.some((y) => Math.abs(y - box.y) < 0.5)
            const bottom = ends.some((y) => Math.abs(y - (box.y + box.height)) < 0.5)
            return [top && 'top', bottom && 'bottom'].filter(Boolean).join(' ')
          }),
        ),
      ]),
    )

    expect(rounded).toEqual([['bottom'], ['top']])
  })
})
