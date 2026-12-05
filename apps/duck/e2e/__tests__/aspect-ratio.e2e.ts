import { expect, type Locator, type Page, test } from '@playwright/test'
import { recordOpacities, view } from '../measure'

const PHOTOS = '**/premium_photo-*'
// A tall photo, so a box that took the photo's shape instead of its own ratio would show it.
const TALL_PHOTO =
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="900"><rect width="300" height="900" fill="#888"/></svg>'

async function servePhotos(page: Page) {
  await page.route(PHOTOS, (route) => route.fulfill({ body: TALL_PHOTO, contentType: 'image/svg+xml' }))
}

async function ratioOf(box: Locator) {
  const size = await box.boundingBox()
  return size ? Math.round((size.width / size.height) * 100) / 100 : 0
}

test.describe('Aspect ratio', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the ratio is measured at one width and then resized')

  test('draws its ratio onto the photo itself, cropping a photo of another shape to fill it', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('aspect-ratio-1'), { waitUntil: 'networkidle' })
    const photo = page.getByRole('img', { name: 'A road through yellow autumn trees toward snow-capped mountains' })

    await expect(photo).toHaveAttribute('data-slot', 'aspect-ratio')
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalHeight)).toBe(900)
    expect(await ratioOf(photo)).toBe(1.78)
    expect(await photo.evaluate((img) => getComputedStyle(img).objectFit)).toBe('cover')
  })

  test('holds its shape before the photo arrives and when it never does', async ({ page }) => {
    await page.route(PHOTOS, (route) => route.abort())
    await page.goto(view('aspect-ratio-1'), { waitUntil: 'networkidle' })
    const photo = page.locator('[data-slot="aspect-ratio"]')

    expect(await ratioOf(photo)).toBe(1.78)
    expect((await photo.boundingBox())?.height).toBeGreaterThan(0)
  })

  test('keeps its ratio as the page narrows', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('aspect-ratio-1'), { waitUntil: 'networkidle' })
    const photo = page.locator('[data-slot="aspect-ratio"]')

    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ height: 900, width })
      await expect.poll(() => ratioOf(photo)).toBe(1.78)
    }
  })

  test('takes the ratio it is given: square, 4:3 and 16:9 side by side', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('aspect-ratio-2'), { waitUntil: 'networkidle' })
    const boxes = page.locator('[data-slot="aspect-ratio"]')

    const ratios = []
    for (let index = 0; index < 3; index++) ratios.push(await ratioOf(boxes.nth(index)))

    expect(ratios).toEqual([1, 1.33, 1.78])
  })

  test('holds a box of text to its ratio, whatever the text', async ({ page }) => {
    await page.goto(view('aspect-ratio-3'), { waitUntil: 'networkidle' })

    expect(await ratioOf(page.locator('[data-slot="aspect-ratio"]'))).toBe(1.78)
  })

  test('follows a right-to-left page', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('aspect-ratio-4'), { waitUntil: 'networkidle' })

    await expect(page.locator('[data-slot="aspect-ratio"]')).toHaveAttribute('dir', 'rtl')
  })

  test('fills the width it is given inside its motion wrapper, at its ratio', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('aspect-ratio-5'), { waitUntil: 'networkidle' })
    const photo = page.locator('[data-slot="aspect-ratio"]')

    const sizes = await photo.evaluate((img: HTMLElement) => {
      const room = img.parentElement?.parentElement as HTMLElement
      const style = getComputedStyle(room)
      return {
        ratio: Math.round((img.offsetWidth / img.offsetHeight) * 100) / 100,
        room: room.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight),
        width: img.offsetWidth,
      }
    })
    expect(sizes.width).toBe(sizes.room)
    expect(sizes.ratio).toBe(1.78)
  })

  test('shows a motion aspect ratio in one jump for a reader who asks for reduced motion, and fades it in otherwise', async ({
    page,
  }) => {
    await servePhotos(page)
    const fadeOf = await recordOpacities(page, ':has(> [data-slot="aspect-ratio"])')
    await page.goto(view('aspect-ratio-5'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await fadeOf()).at(-1)).toEqual([1])

    expect((await fadeOf()).flat().some((opacity) => opacity > 0 && opacity < 1)).toBe(true)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload({ waitUntil: 'networkidle' })
    await expect.poll(async () => (await fadeOf()).at(-1)).toEqual([1])

    expect((await fadeOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })
})
