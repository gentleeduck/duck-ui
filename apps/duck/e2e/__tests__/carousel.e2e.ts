import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { view } from '../measure'
import { openDocsPage } from '../pages'

const EXAMPLES = readdirSync(
  fileURLToPath(new URL('../../../../packages/registry-examples/src/carousel', import.meta.url)),
)
  .map((file) => file.replace(/\.tsx$/, ''))
  .sort((a, b) => Number(a.split('-').at(-1)) - Number(b.split('-').at(-1)))

test.describe('Carousel examples', () => {
  test('fits every example on the carousel page inside its preview, arrows and all, clear of its toolbar', async ({
    page,
  }) => {
    await openDocsPage(page, '/duck-ui/components/carousel')

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview'))
        .filter((preview) => preview.querySelector('[data-slot="carousel"]'))
        .filter((preview) => {
          const frame = preview.getBoundingClientRect()
          const toolbar = preview.parentElement
            ?.querySelector(':scope > [data-slot="button-group"]')
            ?.getBoundingClientRect()
          const parts = Array.from(
            preview.querySelectorAll(
              '[data-slot="carousel-content"], [data-slot="carousel-previous"], [data-slot="carousel-next"]',
            ),
            (part) => part.getBoundingClientRect(),
          )
          const outside = parts.some(
            (box) =>
              box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom,
          )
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

  for (const example of EXAMPLES) {
    test(`keeps the arrows of the ${example} example on screen, and focus on the one pressed at the end`, async ({
      page,
    }) => {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      const carousel = page.locator('[data-slot="carousel"]').first()
      const previous = carousel.locator('[data-slot="carousel-previous"]')
      const next = carousel.locator('[data-slot="carousel-next"]')
      await expect(next).toBeVisible()

      const onScreen = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll('[data-slot="carousel-previous"], [data-slot="carousel-next"]'),
          (button) => {
            const box = button.getBoundingClientRect()
            return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight
          },
        ),
      )
      expect(onScreen).toEqual(onScreen.map(() => true))

      const slides = await carousel.locator('[data-slot="carousel-item"]').count()
      await next.focus()
      for (let press = 0; press < slides; press++) await page.keyboard.press('Enter')
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))

      const end = await next.evaluate((button) => ({
        disabled: (button as HTMLButtonElement).disabled,
        focused: button === document.activeElement,
      }))
      expect(end).toEqual({ disabled: false, focused: true })
      await expect(previous).not.toHaveAttribute('aria-disabled', 'true')
    })
  }

  test('leaves the arrow keys to a field typed into inside a slide', async ({ page }) => {
    await page.goto(view('carousel-1'), { waitUntil: 'networkidle' })
    const previous = page.locator('[data-slot="carousel-previous"]')
    await expect(previous).toHaveAttribute('aria-disabled', 'true')

    for (const field of ['<div contenteditable="true">Mill</div>', '<textarea>Mill</textarea>']) {
      await page.evaluate((html) => {
        const slide = document.querySelector('[data-slot="carousel-item"]') as HTMLElement
        slide.insertAdjacentHTML('afterbegin', html)
        ;(slide.firstElementChild as HTMLElement).focus()
      }, field)
      await page.keyboard.press('ArrowRight')
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))

      await expect(previous).toHaveAttribute('aria-disabled', 'true')
    }
  })
})
