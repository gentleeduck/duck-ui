import { expect, test } from '@playwright/test'
import { focusMarksOf, recordOpacities, showingThrough, view } from '../measure'

const DESCRIPTION =
  'This action cannot be undone. This will permanently delete your account and remove your data from our servers.'

test.describe('Alert dialog', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the alert dialog behaves the same at every width')

  test('opens as an alert dialog named by its title and described by its text, with focus on Cancel', async ({
    page,
  }) => {
    await page.goto(view('alert-dialog-1'), { waitUntil: 'networkidle' })

    await page.getByRole('button', { name: 'Open' }).click()

    const dialog = page.getByRole('alertdialog', { name: 'Are you absolutely sure?' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(DESCRIPTION)
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  })

  test('hides the page behind it from a screen reader and keeps Tab inside', async ({ page }) => {
    await page.goto(view('alert-dialog-1'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open' }).click()
    const dialog = page.getByRole('alertdialog')

    await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(0)

    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Continue' })).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()

    await page.keyboard.press('Shift+Tab')
    await expect(dialog.getByRole('button', { name: 'Continue' })).toBeFocused()
  })

  test('stays open on a click outside, and closes on Escape with focus back on its trigger', async ({ page }) => {
    await page.goto(view('alert-dialog-1'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Open' })
    await trigger.click()

    await page.mouse.click(8, 8)

    await expect(page.getByRole('alertdialog')).toBeVisible()

    await page.keyboard.press('Escape')

    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('closes on its action and on Cancel, with focus back on its trigger each time', async ({ page }) => {
    await page.goto(view('alert-dialog-1'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Open' })

    for (const name of ['Continue', 'Cancel']) {
      await trigger.click()
      await page.getByRole('alertdialog').getByRole('button', { name }).click()

      await expect(page.getByRole('alertdialog')).toHaveCount(0)
      await expect(trigger).toBeFocused()
    }
  })

  test('draws the theme ring on Cancel when opened from the keyboard, and no browser outline beside it', async ({
    page,
  }) => {
    await page.goto(view('alert-dialog-1'), { waitUntil: 'networkidle' })

    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    const cancel = page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' })
    await expect(cancel).toBeFocused()
    await expect.poll(() => focusMarksOf(cancel)).toEqual({ outline: false, ring: true })
  })

  test('puts Cancel before its action in reading order, from the right in a right-to-left page', async ({ page }) => {
    const order: Record<string, boolean> = {}
    for (const [example, trigger, cancel, action] of [
      ['alert-dialog-1', 'Open', 'Cancel', 'Continue'],
      ['alert-dialog-9', 'حذف الحساب', 'إلغاء', 'متابعة'],
    ] as const) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: trigger }).click()
      const dialog = page.getByRole('alertdialog')
      await expect(dialog).toBeVisible()
      const left = async (name: string) => (await dialog.getByRole('button', { name }).boundingBox())?.x ?? 0
      order[example] = (await left(cancel)) < (await left(action))
    }

    expect(order).toEqual({ 'alert-dialog-1': true, 'alert-dialog-9': false })
    await expect(page.getByRole('alertdialog')).toHaveAttribute('dir', 'rtl')
  })

  test('closes only itself on Escape when it opens over a dialog', async ({ page }) => {
    await page.goto(view('alert-dialog-12'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Rename the project' }).click()
    const dialog = page.getByRole('dialog', { name: 'Rename the project' })
    const discard = dialog.getByRole('button', { name: 'Discard' })

    await discard.click()
    await expect(page.getByRole('alertdialog', { name: 'Discard the new name?' })).toBeVisible()

    await page.keyboard.press('Escape')

    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await expect(discard).toBeFocused()

    await discard.click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Discard' }).click()

    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('renames the project on Save, and keeps the old name once the new one is discarded', async ({ page }) => {
    await page.goto(view('alert-dialog-12'), { waitUntil: 'networkidle' })
    const rename = async (name: string) => {
      await page.getByRole('button', { name: 'Rename the project' }).click()
      await page.getByRole('dialog').getByLabel('Name').fill(name)
    }

    await rename('Duck Docs')
    await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
    await rename('Goose UI')
    await page.getByRole('dialog').getByRole('button', { name: 'Discard' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Discard' }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByText('The project is called Duck Docs.')).toBeVisible()
    await page.getByRole('button', { name: 'Rename the project' }).click()
    await expect(page.getByRole('dialog').getByLabel('Name')).toHaveValue('Duck Docs')
  })

  test('opens motion content in one jump for a reader who asks for reduced motion, and scales it in otherwise', async ({
    page,
  }) => {
    const framesOf = await recordOpacities(page, '[role="alertdialog"]')
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      await page.emulateMedia({ reducedMotion })
      await page.goto(view('alert-dialog-11'), { waitUntil: 'networkidle' })

      await page.getByRole('button', { name: 'Open' }).click()
      await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1])

      const between = (await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)
      if (reducedMotion === 'reduce') expect(between).toEqual([])
      else expect(between.length).toBeGreaterThan(0)
    }
  })

  test('turns solid within five frames of opening, so the label of a trigger under it stops crossing its text', async ({
    page,
  }) => {
    await page.goto(view('alert-dialog-1'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Open' })
    const through = await showingThrough(page, trigger)

    await trigger.click()
    const gaps = await through([83, 100, 117, 133, 150, 167, 183], 0.05)

    expect(
      gaps.every((gap) => gap < 16),
      `${gaps}`,
    ).toBe(true)
  })
})

test.describe('Alert dialog on a phone', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 500, 'a desktop has room around any dialog')

  test('keeps every example a gutter in from both edges of the screen', async ({ page }) => {
    const narrow: string[] = []

    for (let example = 1; example <= 12; example++) {
      await page.goto(view(`alert-dialog-${example}`), { waitUntil: 'networkidle' })
      await page.getByRole('button').first().click()
      const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
      await expect(dialog).toBeVisible()
      await page.evaluate(() =>
        Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))),
      )
      const { left, right } = await dialog.evaluate((node) => node.getBoundingClientRect())
      const width = page.viewportSize()?.width ?? 0
      if (Math.min(left, width - right) < 15.5)
        narrow.push(`alert-dialog-${example}: ${Math.round(left)}..${Math.round(right)}`)
    }

    expect(narrow).toEqual([])
  })
})
