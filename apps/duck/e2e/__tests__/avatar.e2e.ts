import { expect, type Locator, type Page, test } from '@playwright/test'
import { recordOpacities, view } from '../measure'

const DOT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

async function servePhotos(page: Page) {
  for (const host of [
    '**/avatars.githubusercontent.com/**',
    '**/github.com/gentleeduck.png',
    '**/raw.githubusercontent.com/**',
  ])
    await page.route(host, (route) => route.fulfill({ body: DOT, contentType: 'image/png' }))
}

function groupOf(page: Page, overflow: string) {
  return page.getByRole('img', { name: overflow }).locator('..')
}

function edgesOf(group: Locator) {
  return group.evaluate((row) =>
    Array.from(row.children, (member) => {
      const { left, right } = member.getBoundingClientRect()
      return { left, right }
    }),
  )
}

function opacitiesOf(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelector('[aria-label="2 more"]')?.parentElement?.children ?? [], (member) =>
      Number(getComputedStyle(member).opacity),
    ),
  )
}

test.describe('Avatar', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'the avatar behaves the same at every width')

  test('shows the photo once it loads, named by its alt, and no fallback beside it', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('avatar-1'), { waitUntil: 'networkidle' })

    await expect(page.getByRole('img', { name: 'wildduck' })).toBeVisible()
    await expect(page.locator('[data-slot="avatar-fallback"]')).toHaveCount(0)
  })

  test('waits its delay before the fallback when a photo fails, and hides the failed photo from a screen reader', async ({
    page,
  }) => {
    await servePhotos(page)
    await page.route('**/avatars/missing.png', (route) => route.abort())
    await page.goto(view('avatar-2'), { waitUntil: 'commit' })
    await page.waitForSelector('[data-slot="avatar"]', { state: 'attached' })
    const fallback = page.locator('[data-slot="avatar-fallback"]', { hasText: 'NF' })

    await expect(fallback).toHaveCount(0)

    await expect(fallback).toBeVisible()
    await expect(page.getByRole('img', { name: 'A photo that is gone' })).toHaveCount(0)
  })

  test('shows the first members of a group, then one +N named for how many more there are', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('avatar-2'), { waitUntil: 'networkidle' })

    await expect(page.getByRole('img', { name: '2 more' })).toHaveText('+2')
    await expect(page.getByRole('img', { name: 'Ada Lovelace' })).toHaveText('AL')
    await expect(page.getByRole('img', { name: 'Grace Hopper' })).toHaveText('GH')
    await expect(page.getByRole('img', { name: 'Alan Turing' })).toHaveCount(0)
  })

  test('names its +N in the words it is given', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('avatar-3'), { waitUntil: 'networkidle' })

    await expect(page.getByRole('img', { name: '2 personas más' })).toHaveText('+2')
    await expect(page.getByText('Picked from srcSet: loaded')).toBeVisible()
  })

  test('stacks a group from the start edge, each member over the one before it, in either direction', async ({
    page,
  }) => {
    await servePhotos(page)
    const steps: Record<string, number[]> = {}
    for (const example of ['avatar-2', 'avatar-4']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      const edges = await edgesOf(groupOf(page, '2 more'))
      steps[example] = edges.slice(1).map((edge, index) => Math.round(edge.left - (edges[index]?.left ?? 0)))
    }

    expect(steps).toEqual({ 'avatar-2': [20, 20, 20], 'avatar-4': [-20, -20, -20] })
    expect(await groupOf(page, '2 more').evaluate((row) => getComputedStyle(row).direction)).toBe('rtl')
  })

  test('writes a group +N with its plus before the count in a right-to-left page', async ({ page }) => {
    await servePhotos(page)
    await page.goto(view('avatar-4'), { waitUntil: 'networkidle' })

    const written = await page.getByRole('img', { name: '2 more' }).evaluate((badge) => {
      const glyphs: { char: string; left: number }[] = []
      const walker = document.createTreeWalker(badge, NodeFilter.SHOW_TEXT)
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        for (let index = 0; index < (text.textContent?.length ?? 0); index++) {
          const range = document.createRange()
          range.setStart(text, index)
          range.setEnd(text, index + 1)
          glyphs.push({ char: text.textContent?.[index] ?? '', left: range.getBoundingClientRect().left })
        }
      }
      return glyphs
        .sort((a, b) => a.left - b.left)
        .map((glyph) => glyph.char)
        .join('')
    })

    expect(written).toBe('+2')
  })

  test('brings a motion group in one member after another, from nothing drawn before it hydrates', async ({ page }) => {
    await servePhotos(page)
    const framesOf = await recordOpacities(page, ':has(> [aria-label="2 more"]) > *')
    await page.goto(view('avatar-5'), { waitUntil: 'networkidle' })
    await expect.poll(() => opacitiesOf(page)).toEqual([1, 1, 1, 1])

    const frames = await framesOf()

    expect(frames[0]).toEqual([0, 0, 0, 0])
    expect(frames.find(([first = 0]) => first > 0.5)?.[3]).toBe(0)
  })

  test('shows a motion avatar and a motion group in one jump for a reader who asks for reduced motion', async ({
    page,
  }) => {
    await servePhotos(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const framesOf = await recordOpacities(
      page,
      ':has(> [data-slot="avatar"]), :has(> [aria-label="2 more"]) > [role="img"]',
    )
    await page.goto(view('avatar-5'), { waitUntil: 'networkidle' })
    await expect.poll(async () => (await framesOf()).at(-1)).toEqual([1, 1, 1, 1, 1, 1])

    expect((await framesOf()).flat().filter((opacity) => opacity !== 0 && opacity !== 1)).toEqual([])
  })
})
