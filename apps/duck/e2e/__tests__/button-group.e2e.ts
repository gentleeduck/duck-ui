import { expect, type Locator, type Page, test } from '@playwright/test'
import { focusMarksOf, recordOpacities, screenMarginsOf, view } from '../measure'
import { openDocsPage } from '../pages'

function shapeOf(target: Locator) {
  return target.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const corner = (value: string) => Number.parseFloat(value) > 0
    return {
      bottom: box.bottom,
      left: box.left,
      right: box.right,
      top: box.top,
      round: {
        bottomLeft: corner(style.borderBottomLeftRadius),
        bottomRight: corner(style.borderBottomRightRadius),
        topLeft: corner(style.borderTopLeftRadius),
        topRight: corner(style.borderTopRightRadius),
      },
    }
  })
}

function buttons(page: Page, ...names: string[]) {
  return Promise.all(names.map((name) => shapeOf(page.getByRole('button', { exact: true, name }))))
}

// The red channel of each pixel in a strip of the page, as it is painted.
async function pixelsOf(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const shot = await page.screenshot({ clip })
  return page.evaluate(
    async (source) => {
      const image = new Image()
      image.src = source
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d') as CanvasRenderingContext2D
      context.drawImage(image, 0, 0)
      return Array.from(
        context.getImageData(0, 0, image.width, image.height).data.filter((_, index) => index % 4 === 0),
      )
    },
    `data:image/png;base64,${shot.toString('base64')}`,
  )
}

function luminanceOf(channel: number) {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

async function separatorContrastOf(page: Page) {
  const [copy] = await buttons(page, 'Copy')
  const line = await page.getByRole('separator').evaluate((separator) => separator.getBoundingClientRect().toJSON())
  const red = await pixelsOf(page, {
    height: 1,
    width: 12,
    x: line.left - 6,
    y: ((copy?.top ?? 0) + (copy?.bottom ?? 0)) / 2,
  })
  const [darker, lighter] = [Math.min(...red), Math.max(...red)].map(luminanceOf)
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05)
}

const OUTER_GROUP = '[data-slot="button-group"]:not([data-slot="button-group"] *)'

test.describe('ButtonGroup', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the group lays out the same at every width')

  test('is a group named by its label, where each button keeps its own Tab stop and the theme ring', async ({
    page,
  }) => {
    await page.goto(view('button-group-2'), { waitUntil: 'networkidle' })

    await expect(page.getByRole('group', { name: 'Media controls' })).toBeVisible()

    for (const name of ['Increase', 'Decrease']) {
      await page.keyboard.press('Tab')
      const button = page.getByRole('button', { name })

      await expect(button).toBeFocused()
      await expect.poll(() => focusMarksOf(button)).toEqual({ outline: false, ring: true })
    }
  })

  test('joins a row: each button overlaps the one before by a pixel, and only the outer corners are round', async ({
    page,
  }) => {
    await page.goto(view('button-group-4'), { waitUntil: 'networkidle' })
    const [first, second, third, , last] = await buttons(page, '1', '2', '3', '4', '5')

    expect(second?.left).toBe((first?.right ?? 0) - 1)
    expect(third?.left).toBe((second?.right ?? 0) - 1)
    expect(first?.round).toEqual({ bottomLeft: true, bottomRight: false, topLeft: true, topRight: false })
    expect(second?.round).toEqual({ bottomLeft: false, bottomRight: false, topLeft: false, topRight: false })
    expect(last?.round).toEqual({ bottomLeft: false, bottomRight: true, topLeft: false, topRight: true })
  })

  test('joins a column top to bottom when vertical', async ({ page }) => {
    await page.goto(view('button-group-2'), { waitUntil: 'networkidle' })
    const [increase, decrease] = await buttons(page, 'Increase', 'Decrease')

    expect(decrease?.top).toBe((increase?.bottom ?? 0) - 1)
    expect(decrease?.left).toBe(increase?.left)
    expect(increase?.round).toEqual({ bottomLeft: false, bottomRight: false, topLeft: true, topRight: true })
    expect(decrease?.round).toEqual({ bottomLeft: true, bottomRight: true, topLeft: false, topRight: false })
  })

  test('lifts the button the keyboard focuses over the one after it, so its edge and ring show whole', async ({
    page,
  }) => {
    await page.goto(view('button-group-4'), { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const focused = page.getByRole('button', { exact: true, name: '2' })

    await expect(focused).toBeFocused()
    const { right, top, bottom } = await shapeOf(focused)
    const onTop = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.textContent,
      [right - 0.5, (top + bottom) / 2],
    )

    expect(onTop).toBe('2')
  })

  test('keeps a separator in sight: the button after it starts where its line ends, in a row and in a column', async ({
    page,
  }) => {
    await page.goto(view('button-group-14'), { waitUntil: 'networkidle' })
    const [left, center, , forward, backward] = await buttons(
      page,
      'Left',
      'Center',
      'Right',
      'Bring forward',
      'Send backward',
    )
    const [between, , across] = await page
      .getByRole('separator')
      .evaluateAll((separators) => separators.map((separator) => separator.getBoundingClientRect().toJSON()))
    const middle = ((left?.top ?? 0) + (left?.bottom ?? 0)) / 2

    expect(new Set(await pixelsOf(page, { height: 1, width: 12, x: (between?.left ?? 0) - 6, y: middle })).size).toBe(2)
    expect(
      new Set(await pixelsOf(page, { height: 12, width: 1, x: (forward?.left ?? 0) + 40, y: (across?.top ?? 0) - 6 }))
        .size,
    ).toBe(2)
    expect(between?.left).toBe(left?.right)
    expect(center?.left).toBe(between?.right)
    expect(between?.height).toBe((left?.bottom ?? 0) - (left?.top ?? 0))
    expect(across?.top).toBe(forward?.bottom)
    expect(backward?.top).toBe(across?.bottom)
    expect(across?.width).toBe((forward?.right ?? 0) - (forward?.left ?? 0))
  })

  test('draws a separator that stands out from the buttons beside it as much in the dark theme as in the light', async ({
    page,
  }) => {
    await page.goto(view('button-group-5'), { waitUntil: 'networkidle' })
    const light = await separatorContrastOf(page)

    await page.emulateMedia({ colorScheme: 'dark' })
    await page.reload({ waitUntil: 'networkidle' })
    const dark = await separatorContrastOf(page)

    expect(dark).toBeGreaterThanOrEqual(light)
  })

  test('sets a group nested in another apart from its neighbour by the whole 8px gap', async ({ page }) => {
    await page.goto(view('button-group-4'), { waitUntil: 'networkidle' })
    const [last, previous] = await buttons(page, '5', 'Previous')

    expect((previous?.left ?? 0) - (last?.right ?? 0)).toBe(8)
  })

  test('in a right-to-left page runs from the right, with the first button round on its right', async ({ page }) => {
    await page.goto(view('button-group-13'), { waitUntil: 'networkidle' })
    const [archive, report] = await buttons(page, 'أرشفة', 'إبلاغ')

    expect(report?.right).toBe((archive?.left ?? 0) + 1)
    expect(archive?.round).toEqual({ bottomLeft: false, bottomRight: true, topLeft: false, topRight: true })
    expect(report?.round).toEqual({ bottomLeft: true, bottomRight: false, topLeft: true, topRight: false })
  })

  test('in a right-to-left toolbar points Back to the right, where the reader came from', async ({ page }) => {
    await page.goto(view('button-group-13'), { waitUntil: 'networkidle' })
    const { head, icon } = await page
      .getByRole('button', { name: 'رجوع' })
      .locator('svg')
      .evaluate((svg) => {
        const [tallest] = Array.from(svg.querySelectorAll('path'), (path) => path.getBoundingClientRect()).sort(
          (a, b) => b.height - a.height,
        )
        const box = svg.getBoundingClientRect()
        return { head: (tallest?.left ?? 0) + (tallest?.width ?? 0) / 2, icon: box.left + box.width / 2 }
      })

    expect(head).toBeGreaterThan(icon)
  })

  test('names each currency select for what it picks', async ({ page }) => {
    for (const example of ['button-group-11', 'button-group-15']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })

      for (const name of ['Convert from', 'Convert to', 'Display in']) {
        await expect(page.getByRole('combobox', { name })).toBeVisible()
      }
    }
  })

  test('brings a motion group in from nothing', async ({ page }) => {
    const framesOf = await recordOpacities(page, OUTER_GROUP)
    await page.goto(view('button-group-15'), { waitUntil: 'networkidle' })

    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1])
    expect((await framesOf())[0]).toEqual([0])
  })

  test('shows a motion group in one jump, with no frame in between, for a reader who asks for reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const framesOf = await recordOpacities(page, OUTER_GROUP)
    await page.goto(view('button-group-15'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1])

    expect((await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })
})

test('fits every example on the button-group page inside its preview, so none scrolls on a phone', async ({ page }) => {
  await openDocsPage(page, '/duck-ui/components/button-group')

  const scrolling = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.preview'))
      .filter((preview) => preview.scrollWidth > preview.clientWidth || preview.scrollHeight > preview.clientHeight)
      .map((preview) => preview.parentElement?.querySelector('a[href*="/view/"]')?.getAttribute('href')),
  )

  expect(scrolling).toEqual([])
})

test('opens the agent tasks popover a margin inside the screen', async ({ page }) => {
  await page.goto(view('button-group-12'), { waitUntil: 'networkidle' })

  await page.getByRole('button', { name: 'Agent tasks' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()

  expect(Math.min(...(await screenMarginsOf(page, '[role="dialog"]')))).toBeGreaterThanOrEqual(10)
})
