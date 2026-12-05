import { expect, test } from '@playwright/test'
import { view } from '../measure'

test.describe('Field examples', () => {
  test('keeps the page where it is when a field form is submitted', async ({ page }) => {
    const reloaded: string[] = []

    for (const example of ['field-1', 'field-14', 'field-17', 'field-18']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.evaluate(() => {
        ;(window as Window & { kept?: boolean }).kept = true
      })
      await page.locator('main form').evaluateAll((forms: HTMLFormElement[]) => {
        for (const form of forms) form.noValidate = true
      })
      await page.locator('main button[type="submit"]').click()
      await page.waitForTimeout(300)
      const kept = await page.evaluate(() => (window as Window & { kept?: boolean }).kept === true)
      if (!kept || page.url().includes('?')) reloaded.push(example)
    }

    expect(reloaded).toEqual([])
  })
})
