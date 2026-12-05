import { expect, type Locator, type Page, test } from '@playwright/test'
import { screenMarginsOf, view } from '../measure'

const trigger = (page: Page) => page.locator('[data-slot="context-menu-trigger"]')
const settled = (page: Page) =>
  page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)))

test.describe('ContextMenu on a phone', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 500, 'a desktop has room on one side of any press')

  test('opens in full view wherever the trigger is pressed, never over the point pressed, and grows from it', async ({
    page,
  }) => {
    await page.goto(view('context-menu-1'), { waitUntil: 'networkidle' })
    const box = await trigger(page).boundingBox()
    if (!box) throw new Error('the trigger has no box')
    const placed: boolean[][] = []

    for (const x of [20, box.width / 2, box.width - 20]) {
      const point = { x: box.x + x, y: box.y + 20 }
      await page.mouse.click(point.x, point.y, { button: 'right' })
      await expect(page.getByRole('menu')).toHaveCount(1)
      await settled(page)
      placed.push(
        await page.getByRole('menu').evaluate((menu, at) => {
          const { left, right, top, bottom } = menu.getBoundingClientRect()
          const over = at.x >= left && at.x <= right && at.y >= top && at.y <= bottom
          const [x, y] = getComputedStyle(menu).transformOrigin.split(' ').map(Number.parseFloat)
          // The 2px side offset, plus up to half a pixel as the position rounds to a whole one.
          const growsFromPoint = Math.abs(left + x - at.x) <= 2.5 && Math.abs(top + y - at.y) <= 2.5
          return [left >= 0 && right <= window.innerWidth, !over, growsFromPoint]
        }, point),
      )
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
    }

    expect(placed).toEqual([
      [true, true, true],
      [true, true, true],
      [true, true, true],
    ])
  })

  test('keeps the menu and its submenu a margin inside the screen wherever the trigger is pressed', async ({
    page,
  }) => {
    await page.goto(view('context-menu-1'), { waitUntil: 'networkidle' })
    const box = await trigger(page).boundingBox()
    if (!box) throw new Error('the trigger has no box')
    const tight: string[] = []

    for (const x of [20, box.width / 2, box.width - 20]) {
      await page.mouse.click(box.x + x, box.y + 20, { button: 'right' })
      await page.getByRole('menuitem', { name: 'More Tools' }).click()
      await expect(page.getByRole('menu')).toHaveCount(2)
      for (const [index, margin] of (await screenMarginsOf(page, '[role="menu"]')).entries())
        if (margin < 10) tight.push(`${index ? 'submenu' : 'menu'} pressed at ${Math.round(x)}: ${margin}`)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
    }

    expect(tight).toEqual([])
  })

  test('chooses nothing when the press that opened it in the middle is let go at once', async ({ page }) => {
    await page.goto(view('context-menu-5'), { waitUntil: 'networkidle' })
    const box = await trigger(page).boundingBox()
    if (!box) throw new Error('the trigger has no box')

    await page.mouse.move(box.x + box.width / 2, box.y + 20)
    await page.mouse.down({ button: 'right' })
    await page.mouse.up({ button: 'right' })
    await expect(page.getByRole('menu')).toHaveCount(1)
    await settled(page)

    expect([await page.getByRole('menu').count(), await page.getByText('last:').textContent()]).toEqual([
      1,
      'Menu open, snap on, last: nothing yet',
    ])
  })
})

test.describe('ContextMenu on Windows', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })

  test('writes each shortcut out with the keys Windows has', async ({ page }) => {
    const shortcuts: [string, string, string][] = [
      ['context-menu-1', 'Back', 'Ctrl+['],
      ['context-menu-7', 'إعادة التحميل', 'Ctrl+R'],
      ['context-menu-10', 'Reload', 'Ctrl+R'],
    ]

    for (const [example, item, keys] of shortcuts) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await trigger(page).click({ button: 'right' })

      await expect(
        page.getByRole('menuitem', { name: item }).locator('[data-slot="context-menu-shortcut"]'),
      ).toHaveText(keys)
    }
  })
})

test('lays every row of each example on one line, its shortcut a gap from its label, in the menu and its submenus', async ({
  page,
}) => {
  const lines = () =>
    Array.from(document.querySelectorAll('[role="menu"] [role^="menuitem"], [data-slot="context-menu-label"]')).flatMap(
      (row) => {
        const shortcut = row.querySelector('[data-slot="context-menu-shortcut"]')
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
        const label: DOMRect[] = []
        const faults: string[] = []
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          const range = document.createRange()
          range.selectNodeContents(text)
          const rects = Array.from(range.getClientRects())
          if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1) faults.push(`wraps: ${row.textContent}`)
          if (!shortcut?.contains(text)) label.push(...rects)
        }
        if (shortcut && label.length) {
          const keys = shortcut.getBoundingClientRect()
          const gap =
            getComputedStyle(row).direction === 'rtl'
              ? Math.min(...label.map((rect) => rect.left)) - keys.right
              : keys.left - Math.max(...label.map((rect) => rect.right))
          if (Math.round(gap) < 8) faults.push(`touches its shortcut: ${row.textContent}`)
        }
        return faults
      },
    )
  const wrapped = new Set<string>()

  for (let example = 1; example <= 10; example++) {
    await page.goto(view(`context-menu-${example}`), { waitUntil: 'networkidle' })
    await trigger(page).click({ button: 'right', position: { x: 20, y: 20 } })
    await expect(page.getByRole('menu').first()).toBeVisible()
    for (const row of await page.getByRole('menu').first().locator('[aria-haspopup="menu"]').all()) {
      await row.hover()
      await expect(row).toHaveAttribute('data-state', 'open')
      for (const text of await page.evaluate(lines)) wrapped.add(`context-menu-${example}: ${text}`)
    }
    for (const text of await page.evaluate(lines)) wrapped.add(`context-menu-${example}: ${text}`)
  }

  expect([...wrapped]).toEqual([])
})

test('writes each shortcut left to right in the right-to-left example', async ({ page }) => {
  await page.goto(view('context-menu-7'), { waitUntil: 'networkidle' })
  await trigger(page).click({ button: 'right', position: { x: 20, y: 20 } })
  await expect(page.getByRole('menu')).toHaveCount(1)

  const reversed = await page.locator('[data-slot="context-menu-shortcut"]').evaluateAll((shortcuts) =>
    shortcuts.flatMap((shortcut) => {
      const text = shortcut.firstChild
      if (!text?.textContent) return []
      const at = (index: number) => {
        const range = document.createRange()
        range.setStart(text, index)
        range.setEnd(text, index + 1)
        return range.getBoundingClientRect().left
      }
      return at(0) < at(text.textContent.length - 1) ? [] : [text.textContent]
    }),
  )

  expect(reversed).toEqual([])
})

test('turning the custom menu off leaves the switch named as it was and the right-click to the browser', async ({
  page,
}) => {
  await page.goto(view('context-menu-6'), { waitUntil: 'networkidle' })
  const label = page.locator('label[for="custom-menu-switch"]')
  const named = await label.textContent()

  await page.getByRole('switch', { name: 'Custom menu' }).click()
  await trigger(page).click({ button: 'right' })

  expect([named, await label.textContent(), await page.getByRole('menu').count()]).toEqual([
    'Custom menu',
    'Custom menu',
    0,
  ])
})

test('keeps the menu lit on the row that opened a submenu while the pointer is in it, wherever it crossed', async ({
  page,
}) => {
  await page.goto(view('context-menu-1'), { waitUntil: 'networkidle' })
  await trigger(page).click({ button: 'right' })
  const row = (name: string) => page.getByRole('menuitem', { name })
  const boxOf = (target: Locator) =>
    target.evaluate((node) => {
      const { left, top, width, height } = node.getBoundingClientRect()
      return [left, top, width, height].map(Math.round)
    })

  await row('More Tools').hover()
  const developerTools = await row('Developer Tools').boundingBox()
  await page.mouse.move((developerTools?.x ?? 0) + 20, (developerTools?.y ?? 0) + (developerTools?.height ?? 0) / 2, {
    steps: 12,
  })

  await expect
    .poll(() => boxOf(page.locator('[data-slot="menu-highlight"]').first()))
    .toEqual(await boxOf(row('More Tools')))
})
