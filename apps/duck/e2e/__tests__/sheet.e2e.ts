import { expect, test } from '@playwright/test'
import { view } from '../measure'

test.describe('Sheet examples', () => {
  test('closes the contents sheet once a chapter is picked, and from its footer', async ({ page }) => {
    await page.goto(view('sheet-5'), { waitUntil: 'networkidle' })
    const contents = page.getByRole('button', { name: 'Contents' })

    await contents.click()
    await page.getByRole('dialog').getByRole('link', { name: 'Chapter 3', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/#Chapter-3$/)

    await contents.click()
    await page.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})
