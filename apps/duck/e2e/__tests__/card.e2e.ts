import { expect, test } from '@playwright/test'
import { view } from '../measure'
import { openDocsPage } from '../pages'

test.describe('Card examples', () => {
  test('fits every example on the card page inside its preview, clear of its toolbar, and never scrolls', async ({
    page,
  }) => {
    await openDocsPage(page, '/duck-ui/components/card')
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview'))
        .filter((preview) => {
          const toolbar = preview.parentElement
            ?.querySelector(':scope > [data-slot="button-group"]')
            ?.getBoundingClientRect()
          const under = Array.from(preview.querySelectorAll('[data-card]')).some((card) => {
            const box = card.getBoundingClientRect()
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
        .map((preview) => preview.parentElement?.querySelector('a[href*="/view/"]')?.getAttribute('href')),
    )

    expect(crowded).toEqual([])
  })

  test('keeps the action column of a card header to the width of its control, however short the title', async ({
    page,
  }) => {
    await page.goto(view('card-3'), { waitUntil: 'networkidle' })

    const header = await page.evaluate(() => {
      const root = document.querySelector('[data-slot="card-header"]') as HTMLElement
      ;(root.querySelector('[data-slot="card-title"]') as HTMLElement).textContent = 'Pond'
      ;(root.querySelector('[data-slot="card-description"]') as HTMLElement).textContent = 'Ducks'
      const action = (root.querySelector('[data-slot="card-action"]') as HTMLElement).getBoundingClientRect()
      const control = (root.querySelector('[data-slot="card-action"] button') as HTMLElement).getBoundingClientRect()
      const title = (root.querySelector('[data-slot="card-title"]') as HTMLElement).getBoundingClientRect()
      const style = getComputedStyle(root)
      const inner = root.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight)
      return {
        action: Math.round(action.width - control.width),
        title: Math.round(title.width - (inner - Number.parseFloat(style.columnGap) - control.width)),
      }
    })

    expect(header).toEqual({ action: 0, title: 0 })
  })

  test('keeps the page where it is when Enter is pressed in a card form', async ({ page }) => {
    const reloaded: string[] = []

    for (const example of ['card-1', 'card-4', 'card-5']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.evaluate(() => {
        ;(window as Window & { kept?: boolean }).kept = true
      })
      await page.getByRole('textbox').first().press('Enter')
      await page.waitForTimeout(300)
      const kept = await page.evaluate(() => (window as Window & { kept?: boolean }).kept === true)
      if (!kept || page.url().includes('?')) reloaded.push(example)
    }

    expect(reloaded).toEqual([])
  })
})
