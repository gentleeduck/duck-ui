import { expect, test } from '@playwright/test'
import { showingThrough, view } from '../measure'

const FADE = [0, 50, 100, 150]
const SOLID_FROM_THE_FIFTH_FRAME = [83, 100, 117, 133, 150, 167, 183]

test.describe('Dialog', () => {
  test('fades in and out over a trigger styled while open with the trigger showing through no more than the page beside it', async ({
    page,
  }) => {
    await page.goto(view('dialog-3'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Edit profile' })
    const through = await showingThrough(page, trigger)

    await trigger.click()
    const opening = await through(FADE, 0.5)
    await page.keyboard.press('Escape')
    const closing = await through(FADE, 0.5)

    expect(
      [...opening, ...closing].every((gap) => gap < 16),
      `${opening} then ${closing}`,
    ).toBe(true)
  })

  test('turns solid within five frames of opening, so the label of a trigger under it stops crossing its text', async ({
    page,
  }) => {
    await page.goto(view('dialog-3'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Edit profile' })
    const through = await showingThrough(page, trigger)

    await trigger.click()
    const gaps = await through(SOLID_FROM_THE_FIFTH_FRAME, 0.05)

    expect(
      gaps.every((gap) => gap < 16),
      `${gaps}`,
    ).toBe(true)
  })
})
