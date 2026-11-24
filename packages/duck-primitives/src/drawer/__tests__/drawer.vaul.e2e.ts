// From vaul, test/tests/*.spec.ts. MIT, see src/__tests__/vaul/LICENSE. Each page is a story in
// drawer.vaul.stories.tsx. vaul's dragWithSpeed ignored its speed and steps and jumped to (0, -200); the helper
// here moves in steps. The three initial-snap cases vaul keeps commented out run. Left out: with-redirect, which
// checks the body position trick this drawer does not use.

import { expect, type Page, test } from '@playwright/test'
import { visitStory } from '../../__tests__/e2e-helpers'

const ANIMATION_DURATION = 500

const visit = (page: Page, name: string) => visitStory(page, `drawer-vaul--${name}`)

async function openDrawer(page: Page) {
  await expect(page.getByTestId('content')).not.toBeVisible()
  await page.getByTestId('trigger').click()
  await page.waitForTimeout(ANIMATION_DURATION)
  await expect(page.getByTestId('content')).toBeVisible()
}

// Held inside the viewport: Firefox under Playwright drops the moves and the release of a pointer outside it.
async function dragTo(page: Page, selector: string, dy: number, { steps = 10, ms = 300 } = {}) {
  const box = await page.getByTestId(selector).boundingBox()
  const height = page.viewportSize()?.height ?? 0
  if (!box) throw new Error('nothing to drag')
  const x = box.x + box.width / 2
  const y = box.y + 10
  const toY = Math.min(Math.max(y + dy, 1), height - 1)
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let step = 1; step <= steps; step++) {
    await page.mouse.move(x, y + ((toY - y) * step) / steps)
    await page.waitForTimeout(ms / steps)
  }
  await page.mouse.up()
}

test.describe('vaul: base', () => {
  test.beforeEach(async ({ page }) => {
    await visit(page, 'without-scaled-background')
  })

  test('should open drawer', async ({ page }) => {
    await expect(page.getByTestId('content')).not.toBeVisible()

    await page.getByTestId('trigger').click()

    await expect(page.getByTestId('content')).toBeVisible()
  })

  test('should close on background interaction', async ({ page }) => {
    await openDrawer(page)

    await page.mouse.click(0, 0)

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).not.toBeVisible()
  })

  test('should close when `Drawer.Close` is clicked', async ({ page }) => {
    await openDrawer(page)

    await page.getByTestId('drawer-close').click()

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).not.toBeVisible()
  })

  test('should close when controlled', async ({ page }) => {
    await openDrawer(page)

    await page.getByTestId('controlled-close').click()

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).not.toBeVisible()
  })

  test('should be open by default when `defaultOpen` is true', async ({ page }) => {
    await visit(page, 'default-open')

    await expect(page.getByTestId('content')).toBeVisible()
  })

  test('should close when dragged down', async ({ page }) => {
    await openDrawer(page)

    await dragTo(page, 'content', 800, { ms: 100 })

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).not.toBeVisible()
  })

  test('should not close when dragged up', async ({ page }) => {
    await openDrawer(page)

    await dragTo(page, 'content', -800, { ms: 100 })

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).toBeVisible()
  })
})

test.describe('vaul: controlled', () => {
  test.beforeEach(async ({ page }) => {
    await visit(page, 'controlled')
  })

  test('should not close when clicked on overlay and only the open prop is passed', async ({ page }) => {
    await expect(page.getByTestId('content')).not.toBeVisible()
    await page.getByTestId('trigger').click()
    await expect(page.getByTestId('content')).toBeVisible()

    await page.mouse.click(0, 0)

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).toBeVisible()
  })

  test('springs back after a drag that would close it when only the open prop is passed', async ({ page }) => {
    await page.getByTestId('trigger').click()
    const content = page.getByTestId('content')
    await expect(content).toBeVisible()
    await page.waitForTimeout(ANIMATION_DURATION)
    const opened = (await content.boundingBox())!

    await dragTo(page, 'content', 200)

    await expect.poll(async () => Math.round((await content.boundingBox())!.y)).toBe(Math.round(opened.y))
    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(content).toBeVisible()
    expect(Math.round((await content.boundingBox())!.y)).toBe(Math.round(opened.y))
  })

  test('should close when clicked on overlay and open and onOpenChange props are passed', async ({ page }) => {
    await expect(page.getByTestId('fully-controlled-content')).not.toBeVisible()
    await page.getByTestId('fully-controlled-trigger').click()
    await expect(page.getByTestId('fully-controlled-content')).toBeVisible()

    await page.mouse.click(0, 0)

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('fully-controlled-content')).not.toBeVisible()
  })
})

test.describe('vaul: initial snap', () => {
  test.beforeEach(async ({ page }) => {
    await visit(page, 'initial-snap')
    await page.waitForTimeout(ANIMATION_DURATION + 100)
  })

  const index = (page: Page) => page.getByTestId('active-snap-index')

  test('should be open and snapped on initial load', async ({ page }) => {
    await expect(page.getByTestId('content')).toBeVisible()
    await expect(index(page)).toHaveText('1')
  })

  test('should snap to next snap point when dragged up (commented out in vaul)', async ({ page }) => {
    await dragTo(page, 'content', -300, { ms: 900 })

    await expect(index(page)).toHaveText('2')
  })

  test('should snap to last snap point when flicked up (commented out in vaul)', async ({ page }) => {
    await dragTo(page, 'content', -150, { ms: 40, steps: 3 })

    await expect(index(page)).toHaveText('2')
  })

  test('should close when flicked down from the first snap point (commented out in vaul)', async ({ page }) => {
    await dragTo(page, 'content', 210, { ms: 900 })

    await expect(index(page)).toHaveText('0')

    await dragTo(page, 'content', 120, { ms: 40, steps: 3 })

    await expect(page.getByTestId('content')).not.toBeVisible()
  })
})

test.describe('vaul: nested', () => {
  test('should open and close nested drawer', async ({ page }) => {
    await visit(page, 'nested-drawers')
    await openDrawer(page)

    await page.getByTestId('nested-trigger').click()

    await expect(page.getByTestId('nested-content')).toBeVisible()

    await page.getByTestId('nested-close').click()

    await expect(page.getByTestId('nested-content')).not.toBeVisible()
    await expect(page.getByTestId('content')).toBeVisible()
  })
})

test.describe('vaul: non-dismissible', () => {
  test.beforeEach(async ({ page }) => {
    await visit(page, 'non-dismissible')
  })

  test('should not close on background interaction', async ({ page }) => {
    await openDrawer(page)

    await page.mouse.click(0, 0)

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).toBeVisible()
  })

  test('should not close when dragged down', async ({ page }) => {
    await openDrawer(page)

    await dragTo(page, 'content', 800, { ms: 100 })

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).toBeVisible()
  })

  test('should close when the dismiss button is clicked', async ({ page }) => {
    await openDrawer(page)

    await page.getByTestId('dismiss-button').click()

    await page.waitForTimeout(ANIMATION_DURATION)
    await expect(page.getByTestId('content')).not.toBeVisible()
  })
})

test.describe('vaul: with handle', () => {
  test('click should cycle to the next snap point', async ({ page }) => {
    await visit(page, 'with-handle')
    await openDrawer(page)

    await expect(page.getByTestId('active-snap-index')).toHaveText('0')

    await page.getByTestId('handle').click()

    await expect(page.getByTestId('active-snap-index')).toHaveText('1')
  })
})

test.describe('vaul: scaled background', () => {
  test('should scale background', async ({ page }) => {
    await visit(page, 'with-scaled-background')
    await expect(page.locator('[data-vaul-drawer-wrapper]')).not.toHaveCSS('transform', /matrix/)

    await page.getByTestId('trigger').click()

    await expect(page.locator('[data-vaul-drawer-wrapper]')).toHaveCSS('transform', /matrix/)
  })

  test('should scale background when dragging', async ({ page }) => {
    await visit(page, 'with-scaled-background')
    await openDrawer(page)
    const box = await page.getByTestId('content').boundingBox()
    await page.mouse.move((box?.x ?? 0) + 20, (box?.y ?? 0) + 10)
    await page.mouse.down()
    for (let step = 1; step <= 5; step++) {
      await page.mouse.move((box?.x ?? 0) + 20, (box?.y ?? 0) + 10 + step * 10)
      await page.waitForTimeout(100)
    }

    await expect(page.locator('[data-vaul-drawer-wrapper]')).toHaveCSS('transform', /matrix/)

    await page.mouse.up()

    await expect(page.locator('[data-vaul-drawer-wrapper]')).toHaveCSS('transform', /matrix/)
  })

  test('should not scale background', async ({ page }) => {
    await visit(page, 'without-scaled-background')
    await openDrawer(page)

    await expect(page.locator('[data-vaul-drawer-wrapper]')).toHaveCSS('transform', 'none')
  })
})
