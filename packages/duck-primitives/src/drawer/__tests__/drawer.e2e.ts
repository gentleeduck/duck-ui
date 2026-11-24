import { expect, type Locator, type Page, test } from '@playwright/test'
import { visitStory } from '../../__tests__/e2e-helpers'

// By attribute: a modal drawer hides the page behind it from the accessibility tree, outputs and all.
const output = (page: Page, name: string) => page.locator(`output[aria-label="${name}"]`)
const drawer = (page: Page, name: string) => page.getByRole('dialog', { name })

/** A real drag: the pointer moves in steps over `ms`, so a slow drag and a flick are told apart. It stays inside the
 * viewport, since Firefox under Playwright drops the moves and the release of a pointer outside it. */
async function drag(page: Page, target: Locator, dx: number, dy: number, { steps = 12, ms = 900, from = 0.1 } = {}) {
  const box = await target.boundingBox()
  const viewport = page.viewportSize()
  if (!box || !viewport) throw new Error('nothing to drag')
  const x = box.x + box.width / 2
  const y = box.y + box.height * from
  const toX = Math.min(Math.max(x + dx, 1), viewport.width - 1)
  const toY = Math.min(Math.max(y + dy, 1), viewport.height - 1)
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let step = 1; step <= steps; step++) {
    await page.mouse.move(x + ((toX - x) * step) / steps, y + ((toY - y) * step) / steps)
    await page.waitForTimeout(ms / steps)
  }
  await page.mouse.up()
}

async function visit(page: Page, ...toggles: string[]) {
  await visitStory(page, 'drawer--basic')
  for (const toggle of toggles) await page.getByRole('checkbox', { name: toggle }).check()
}

async function open(page: Page, trigger = 'Settings') {
  await page.getByRole('button', { name: trigger }).click()
  await expect(output(page, 'Animation')).toHaveText('opened')
}

test.describe('Drawer', () => {
  test('opens with focus inside, and Escape closes it back to its trigger once its animation has run', async ({
    page,
  }) => {
    await visit(page)
    await open(page)

    await expect(drawer(page, 'Settings')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused()

    await page.keyboard.press('Escape')

    await expect(drawer(page, 'Settings')).toHaveCount(0)
    await expect(output(page, 'Animation')).toHaveText('closed')
    await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused()
  })

  test('closes from its button and from a click on the overlay', async ({ page }) => {
    await visit(page)
    await open(page)

    await page.getByRole('button', { name: 'Done' }).click()

    await expect(drawer(page, 'Settings')).toHaveCount(0)

    await open(page)
    await page.mouse.click(5, 5)

    await expect(drawer(page, 'Settings')).toHaveCount(0)
  })

  test('closes after a slow drag past a quarter of it, and springs back after a short one', async ({ page }) => {
    await visit(page)
    await open(page)
    const settings = drawer(page, 'Settings')
    const resting = await settings.boundingBox()

    await drag(page, settings, 0, 40)

    await expect(settings).toBeVisible()
    await expect.poll(async () => Math.round((await settings.boundingBox())?.y ?? 0)).toBe(Math.round(resting?.y ?? 0))

    await drag(page, settings, 0, (resting?.height ?? 0) * 0.6)

    await expect(settings).toHaveCount(0)
  })

  test('closes on a fast flick however short, and stays after a drag toward its open edge', async ({ page }) => {
    await visit(page)
    await open(page)
    const settings = drawer(page, 'Settings')

    await drag(page, settings, 0, -150)

    await expect(settings).toBeVisible()

    await page.waitForTimeout(600)
    await drag(page, settings, 0, 60, { ms: 40, steps: 3 })

    await expect(settings).toHaveCount(0)
  })

  test('scrolls its content rather than closing while the content is scrolled', async ({ page }) => {
    await visit(page)
    await open(page)
    const options = page.getByRole('group', { name: 'Options' })
    await options.evaluate((node) => {
      node.scrollTop = 120
    })

    await drag(page, options, 0, 200, { from: 0.5 })

    await expect(drawer(page, 'Settings')).toBeVisible()
  })

  test('never drags from a field, which keeps its own press', async ({ page }) => {
    await visit(page)
    await open(page)

    await drag(page, page.getByRole('textbox', { name: 'Name' }), 0, 300, { from: 0.5 })

    await expect(drawer(page, 'Settings')).toBeVisible()
  })

  test('stays put when it cannot be dismissed, and its button still closes it', async ({ page }) => {
    await visit(page, 'Non-dismissible')
    await open(page)
    const settings = drawer(page, 'Settings')

    await page.keyboard.press('Escape')
    await page.mouse.click(5, 5)
    await drag(page, settings, 0, 400)

    await expect(settings).toBeVisible()

    await page.getByRole('button', { name: 'Done' }).click()

    await expect(settings).toHaveCount(0)
  })

  test('not modal, leaves the page clickable and stays open while it is used', async ({ page }) => {
    await visit(page, 'Non-modal')
    await open(page)

    await page.getByRole('button', { name: 'Outside' }).click()
    await page.getByRole('button', { name: 'Outside' }).click()

    await expect(output(page, 'Outside clicks')).toHaveText('2')
    await expect(drawer(page, 'Settings')).toBeVisible()
  })

  test('slides from the side it is given, start following the reading direction', async ({ page }) => {
    await visit(page, 'Right-to-left')
    await page.getByRole('combobox', { name: 'Side' }).selectOption('start')
    await open(page)
    const settings = drawer(page, 'Settings')
    const width = page.viewportSize()?.width ?? 0

    await expect
      .poll(async () =>
        Math.round(((await settings.boundingBox())?.x ?? 0) + ((await settings.boundingBox())?.width ?? 0)),
      )
      .toBe(width)

    await drag(page, settings, 200, 0, { from: 0.05 })

    await expect(settings).toHaveCount(0)
  })
})

test.describe('Drawer with snap points', () => {
  const content = (page: Page) => drawer(page, 'Snap points')
  const top = async (page: Page) => Math.round((await content(page).boundingBox())?.y ?? 0)

  async function openSnapping(page: Page, ...toggles: string[]) {
    await visitStory(page, 'drawer--snap-points')
    for (const toggle of toggles) await page.getByRole('checkbox', { name: toggle }).check()
    await page.getByRole('button', { name: 'Open' }).click()
    await expect(content(page)).toBeVisible()
    await page.waitForTimeout(600)
  }

  test('opens at its first snap point, 148px tall, with the overlay hidden below fadeFromIndex', async ({ page }) => {
    await openSnapping(page)
    const height = page.viewportSize()?.height ?? 0

    await expect.poll(() => top(page)).toBe(height - 148)
    await expect(page.locator('[data-slot="drawer-overlay"]')).toHaveCSS('opacity', '0')
  })

  test('lands a slow drag on the nearest snap point, and shows the overlay from there', async ({ page }) => {
    await openSnapping(page)

    await drag(page, content(page), 0, -200, { from: 0.02 })

    await expect(output(page, 'Snap point')).toHaveText('1')
    await expect(page.locator('[data-slot="drawer-overlay"]')).toHaveCSS('opacity', '1')
  })

  test('jumps a flick to the last snap point, or one at a time when sequential', async ({ page }) => {
    await openSnapping(page)

    await drag(page, content(page), 0, -120, { from: 0.02, ms: 40, steps: 3 })

    await expect(output(page, 'Snap point')).toHaveText('2')

    await openSnapping(page, 'Sequential')
    await drag(page, content(page), 0, -120, { from: 0.02, ms: 40, steps: 3 })

    await expect(output(page, 'Snap point')).toHaveText('1')
  })

  test('cycles through its snap points from the handle, by click and by keyboard', async ({ page }) => {
    await openSnapping(page)
    const handle = page.getByRole('button', { name: 'Resize Drawer' })

    await handle.click()

    await expect(output(page, 'Snap point')).toHaveText('1')

    await handle.focus()
    await page.keyboard.press('Enter')

    await expect(output(page, 'Snap point')).toHaveText('2')

    await page.keyboard.press('Space')

    await expect(content(page)).toHaveCount(0)
  })

  test('cannot be dragged closed from its first snap point when it cannot be dismissed', async ({ page }) => {
    await openSnapping(page, 'Non-dismissible')
    const resting = await top(page)

    await drag(page, content(page), 0, 120, { from: 0.02 })

    await expect(content(page)).toBeVisible()
    await expect.poll(() => top(page)).toBe(resting)
  })
})

test.describe('Nested drawers', () => {
  test('scale the drawer behind back while one is open over it, and give it back as it closes', async ({ page }) => {
    await visitStory(page, 'drawer--nested')
    await page.getByRole('button', { name: 'Open', exact: true }).click()
    const outer = page.getByTestId('outer')
    await expect(outer).toBeVisible()

    await page.getByRole('button', { name: 'Open nested' }).click()

    await expect(drawer(page, 'Inner')).toBeVisible()
    await expect.poll(() => outer.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).a)).toBeLessThan(1)
    await expect(page.locator('[data-slot="drawer-overlay"][data-nested]')).not.toHaveCSS(
      'background-color',
      'rgba(0, 0, 0, 0)',
    )

    await page.getByRole('button', { name: 'Back' }).click()

    await expect(drawer(page, 'Inner')).toHaveCount(0)
    await expect.poll(() => outer.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).a)).toBe(1)
  })
})

test.describe('Scaled background', () => {
  test('scales the page wrapper back while open, paints behind it, and gives both back', async ({ page }) => {
    await visitStory(page, 'drawer--scaled-background')
    const wrapper = page.locator('[data-drawer-wrapper]')

    await page.getByRole('button', { name: 'Open' }).click()

    await expect
      .poll(() => wrapper.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).a))
      .toBeLessThan(1)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)')

    await page.getByRole('button', { name: 'Done' }).click()

    await expect.poll(() => wrapper.evaluate((node) => getComputedStyle(node).transform)).toBe('none')
  })

  test('eases the page back to full size as the drawer closes, rather than snapping', async ({ page }) => {
    await visitStory(page, 'drawer--scaled-background')
    const wrapper = page.locator('[data-drawer-wrapper]')
    await page.getByRole('button', { name: 'Open' }).click()
    await expect(page.getByRole('dialog', { name: 'Scaled' })).toBeVisible()
    await page.waitForTimeout(600)

    const scales = await wrapper.evaluate((node) => {
      const read = () => new DOMMatrix(getComputedStyle(node).transform).a
      const seen: number[] = []
      ;(document.querySelector('[data-slot="dialog-close"]') as HTMLElement).click()
      return new Promise<number[]>((resolve) => {
        const started = performance.now()
        const frame = () => {
          seen.push(read())
          if (performance.now() - started < 450) requestAnimationFrame(frame)
          else resolve(seen)
        }
        requestAnimationFrame(frame)
      })
    })

    expect(scales.filter((scale) => scale > 0.96 && scale < 0.999).length).toBeGreaterThan(2)
  })
})
