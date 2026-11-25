import { expect, test } from '@playwright/test'
import { visitStory } from '../../__tests__/e2e-helpers'

test.describe('Avatar', () => {
  test('shows the image once it loads, with no fallback, and reports loading then loaded', async ({ page }) => {
    await visitStory(page, 'avatar--loaded')

    await expect(page.getByRole('img', { name: 'Ada' })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Ada' })).toHaveAttribute('data-state', 'loaded')
    await expect(page.getByText('AL', { exact: true })).toHaveCount(0)
    // StrictMode runs the status effect twice in development.
    await expect(page.getByText(/^Statuses (loading )+loaded$/)).toBeVisible()
  })

  test('shows the fallback when the image fails, and keeps the broken image out of sight', async ({ page }) => {
    await visitStory(page, 'avatar--broken')

    await expect(page.getByText('AL', { exact: true })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Ada', includeHidden: true })).toHaveAttribute('data-state', 'error')
    await expect(page.getByRole('img', { name: 'Ada', includeHidden: true })).toBeHidden()
  })

  test('renders no image and shows the fallback when there is no source', async ({ page }) => {
    await visitStory(page, 'avatar--no-source')

    await expect(page.getByText('AL', { exact: true })).toBeVisible()
    await expect(page.locator('img')).toHaveCount(0)
  })

  test('holds the fallback back for delayMs', async ({ page }) => {
    await visitStory(page, 'avatar--delayed-fallback')

    await expect(page.locator('[data-slot="avatar"]')).toBeAttached()
    await expect(page.getByText('AL', { exact: true })).toHaveCount(0)
    await expect(page.getByText('AL', { exact: true })).toBeVisible()
  })

  test('follows a source that changes, from broken to loaded and back', async ({ page }) => {
    await visitStory(page, 'avatar--changing-source')
    await expect(page.getByText('AL', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Swap' }).click()
    await expect(page.getByRole('img', { name: 'Ada' })).toBeVisible()
    await expect(page.getByText('AL', { exact: true })).toHaveCount(0)

    await page.getByRole('button', { name: 'Swap' }).click()
    await expect(page.getByText('AL', { exact: true })).toBeVisible()
  })
})

test.describe('Avatar stories', () => {
  test("holds the initials in a slow photo's place, waits out delayMs, and gives way to the photo", async ({
    page,
  }) => {
    // Not visitStory: in Firefox the load event it waits for holds until the slow photo arrives.
    await page.goto('/iframe.html?id=components-avatar--slow&bare', { waitUntil: 'commit' })
    const figures = page.locator('figure')

    await expect(figures.first().getByText('AL', { exact: true })).toBeVisible()
    await expect(figures.nth(1).getByText('AL', { exact: true })).toHaveCount(0)
    await expect(figures.nth(1).getByText('AL', { exact: true })).toBeVisible()
    await expect(page.getByText('Status loading')).toBeVisible()

    await expect(page.getByRole('img', { name: 'Ada Lovelace', exact: true })).toBeVisible()
    await expect(page.getByText('AL', { exact: true })).toHaveCount(0)
    await expect(page.getByText('Status loaded')).toBeVisible()

    await page.getByRole('button', { name: 'Load again' }).click()

    await expect(page.getByText('Status loading')).toBeVisible()
    await expect(figures.first().getByText('AL', { exact: true })).toBeVisible()
    await expect(figures.nth(1).getByText('AL', { exact: true })).toHaveCount(0)
    await expect(figures.nth(1).getByText('AL', { exact: true })).toBeVisible()
    await expect(page.getByText('Status loaded')).toBeVisible()
  })

  test('loads a photo from srcSet alone', async ({ page }) => {
    await visitStory(page, 'avatar--src-set')
    const photo = page.getByRole('img', { name: 'Ada Lovelace' })

    await expect(photo).toHaveAttribute('data-state', 'loaded')
    await expect(photo).not.toHaveAttribute('src')
    await expect(page.getByText('Status loaded')).toBeVisible()
  })

  test('draws each size it is given, its initials scaled to it', async ({ page }) => {
    await visitStory(page, 'avatar--sizes')
    const widths = await page
      .locator('[data-slot="avatar"]')
      .evaluateAll((avatars) => avatars.map((avatar) => avatar.getBoundingClientRect().width))

    expect(widths).toEqual([24, 32, 40, 56, 80, 24, 32, 40, 56, 80])
    await expect(page.getByText('AL', { exact: true }).last()).toHaveCSS('font-size', '28px')
  })

  test('rounds a square avatar and its fallback alike', async ({ page }) => {
    await visitStory(page, 'avatar--shapes')
    const fallenBack = page.locator('figure').nth(2)

    await expect(fallenBack.locator('[data-slot="avatar"]')).toHaveCSS('border-radius', '8px')
    await expect(fallenBack.getByText('AL', { exact: true })).toHaveCSS('border-radius', '8px')
  })

  test('names every face in a group, a fallen-back one too, and the count of the rest', async ({ page }) => {
    await visitStory(page, 'avatar--group')

    for (const name of ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson']) {
      await expect(page.getByRole('img', { name, exact: true }).first()).toBeVisible()
    }
    await expect(page.getByRole('img', { name: '2 more' })).toHaveText('+2')
  })

  test('names each presence dot', async ({ page }) => {
    await visitStory(page, 'avatar--presence')

    for (const presence of ['Online', 'Away', 'Busy', 'Offline']) {
      await expect(page.getByRole('img', { name: presence, exact: true })).toBeVisible()
    }
  })

  test('renders as a link of its own with asChild, reached by Tab', async ({ browserName, page }) => {
    await visitStory(page, 'avatar--as-child')
    const link = page.getByRole('link', { name: "Ada Lovelace's profile" })

    await expect(link).toHaveAttribute('data-slot', 'avatar')
    // WebKit, as Safari does, leaves links out of Tab unless Option is held.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(link).toBeFocused()
  })

  test('settles every face of the motion group at full size, again on replay', async ({ page }) => {
    await visitStory(page, 'avatar--motion')
    const settled = () =>
      page
        .locator('[data-slot="avatar"], [role="img"]')
        .evaluateAll((faces) =>
          faces.every((face) => face.getAnimations().length === 0 && getComputedStyle(face).opacity === '1'),
        )

    await expect.poll(settled).toBe(true)

    await page.getByRole('button', { name: 'Replay' }).click()

    await expect.poll(settled).toBe(true)
  })

  test('overlaps the group the other way right to left, keeping the count as +2', async ({ page }) => {
    await visitStory(page, 'avatar--rtl')
    const faces = page.locator('[data-slot="avatar"]')
    const [first, second] = await Promise.all([faces.nth(1).boundingBox(), faces.nth(2).boundingBox()])

    expect((first?.x ?? 0) > (second?.x ?? 0)).toBe(true)
    await expect(page.getByRole('img', { name: '2 آخران' })).toHaveText('+2')
  })
})
