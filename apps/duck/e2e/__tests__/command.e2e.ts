import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'

function underTheResults(page: Page) {
  return page.getByRole('dialog').evaluate((dialog) => {
    const shown = [...dialog.querySelectorAll('[role="option"], [data-slot="command-empty"]')].filter(
      (part) => (part as HTMLElement).offsetParent !== null,
    )
    const last = Math.max(...shown.map((part) => part.getBoundingClientRect().bottom))
    return Math.round(dialog.getBoundingClientRect().bottom - last)
  })
}

function topAgainstAFullPanel(page: Page) {
  return page
    .getByRole('dialog')
    .evaluate((dialog) => Math.round(dialog.getBoundingClientRect().top - Math.max(16, window.innerHeight / 2 - 250)))
}

async function statesWhileTyping(page: Page, keys: string[]) {
  const sampling = page.evaluate(
    (ms) =>
      new Promise<string[]>((done) => {
        const seen = new Set<string>()
        const shown = (selector: string) =>
          Array.from(document.querySelectorAll<HTMLElement>(selector)).some((part) => part.offsetParent !== null)
        const end = performance.now() + ms
        const frame = () => {
          const states = [
            ['loading', '[role="progressbar"]'],
            ['empty', '[data-slot="command-empty"]'],
            ['results', '[role="option"]'],
          ].flatMap(([state, selector]) => (shown(selector as string) ? [state] : []))
          seen.add(states.join(' and ') || 'nothing')
          if (performance.now() < end) requestAnimationFrame(frame)
          else done([...seen])
        }
        requestAnimationFrame(frame)
      }),
    keys.length * 900 + 300,
  )
  for (const key of keys) {
    await page.keyboard.press(key)
    await page.waitForTimeout(900)
  }
  return sampling
}

test.describe('Command', () => {
  test('shows one state at a time while its own search runs, and says when a search finds nothing', async ({
    page,
  }) => {
    const searches: [string, string][] = [
      ['command-5', 'No one found.'],
      ['command-9', 'No city found.'],
      ['command-async', 'No package found.'],
    ]

    for (const [example, nothing] of searches) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.getByRole('combobox').click()
      await expect(page.getByRole('progressbar')).toHaveCount(0)

      const states = await statesWhileTyping(page, ['a', 'm', 'z', 'Backspace', 'Backspace'])

      expect
        .soft(
          states.filter((state) => state.includes(' and ') || state === 'nothing'),
          example,
        )
        .toEqual([])
      await page.getByRole('combobox').fill('zzqx')
      await expect.soft(page.getByText(nothing), example).toBeVisible()
    }
  })

  test('draws no ring around its search box, clicked into in a combobox or focused on the page', async ({ page }) => {
    const ringOf = () =>
      page
        .locator('[data-slot="command-input-wrapper"]')
        .first()
        .evaluate((wrapper) => getComputedStyle(wrapper).boxShadow)

    await page.goto(view('combobox-1'), { waitUntil: 'networkidle' })
    await page.getByRole('combobox', { name: 'Framework' }).click()
    await page.getByRole('combobox', { name: 'Search framework' }).click()
    const clicked = await ringOf()
    await page.goto(view('command-1'), { waitUntil: 'networkidle' })
    await page.locator('[data-slot="command-input"]').first().focus()
    const focused = await ringOf()

    expect([clicked, focused]).toEqual(['none', 'none'])
  })

  test('draws every inline command on the command page as tall as what it holds, clear of its toolbar', async ({
    page,
  }) => {
    await page.goto('/duck-ui/components/command', { waitUntil: 'networkidle' })

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview [data-slot="command"]')).flatMap((command) => {
        const box = command.getBoundingClientRect()
        const style = getComputedStyle(command)
        const toolbar = command
          .closest('.preview')
          ?.parentElement?.querySelector(':scope > [data-slot="button-group"]')
          ?.getBoundingClientRect()
        const held = Math.max(...Array.from(command.children).map((part) => part.getBoundingClientRect().bottom))
        const blank =
          box.bottom - Number.parseFloat(style.paddingBottom) - Number.parseFloat(style.borderBottomWidth) - held
        const under =
          toolbar !== undefined &&
          box.top < toolbar.bottom &&
          box.bottom > toolbar.top &&
          box.left < toolbar.right &&
          box.right > toolbar.left
        const example = command
          .closest('.preview')
          ?.parentElement?.querySelector('a[href*="/view/"]')
          ?.getAttribute('href')
        return blank > 1 || under
          ? [`${example}: ${Math.round(blank)}px blank${under ? ', under its toolbar' : ''}`]
          : []
      }),
    )

    expect(crowded).toEqual([])
  })

  test('shows the whole placeholder of every inline command on the command page', async ({ page }) => {
    await page.goto('/duck-ui/components/command', { waitUntil: 'networkidle' })

    const cut = await page.evaluate(async () => {
      await document.fonts.ready
      const pen = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
      return Array.from(document.querySelectorAll<HTMLInputElement>('.preview [data-slot="command-input"]'))
        .filter((input) => {
          const style = getComputedStyle(input)
          pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
          const room = input.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight)
          return pen.measureText(input.placeholder).width > room
        })
        .map((input) => input.placeholder)
    })

    expect(cut).toEqual([])
  })

  test('fits each command dialog to its results, with its search held where it opened', async ({ page }) => {
    const byButton = () => page.getByRole('button').first().click()
    const dialogs: [string, () => Promise<void>, string][] = [
      ['command-2', () => page.keyboard.press('ControlOrMeta+j'), 'No results found.'],
      ['command-8', byButton, 'Nothing matches.'],
      ['command-10', byButton, 'No results.'],
      ['command-13', byButton, 'No project found.'],
    ]

    for (const [example, open, message] of dialogs) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await open()
      await expect.poll(() => topAgainstAFullPanel(page)).toBe(0)
      await expect.poll(() => underTheResults(page)).toBeLessThanOrEqual(16)

      await page.getByRole('dialog').getByRole('combobox').fill('zzqx')

      await expect(page.getByRole('dialog').getByText(message)).toBeVisible()
      await expect.poll(() => underTheResults(page)).toBeLessThanOrEqual(16)
      expect(await topAgainstAFullPanel(page)).toBe(0)
    }
  })

  test('draws a row with a shortcut as tall as a row without one', async ({ page }) => {
    await page.goto(view('command-1'), { waitUntil: 'networkidle' })

    const height = (name: string) =>
      page.getByRole('option', { name }).evaluate((row) => Math.round(row.getBoundingClientRect().height))

    expect(await height('Profile')).toBe(await height('Calendar'))
  })

  test('writes each shortcut a size under its item, at 12px', async ({ page }) => {
    await page.goto(view('command-1'), { waitUntil: 'networkidle' })

    const sizes = await page
      .locator('[data-slot="command-badge"]')
      .evaluateAll((keys) => keys.map((key) => getComputedStyle(key).fontSize))

    expect(sizes).toEqual(['12px', '12px', '12px'])
  })

  test('slides the highlight to the row under the mouse in the keyboard palette', async ({ page }) => {
    await page.goto(view('command-7'), { waitUntil: 'networkidle' })
    const row = (name: string) => page.getByRole('option', { name, exact: true })
    const slidTo = () =>
      page.locator('[data-slot="command"]').evaluate((command) => {
        const highlight = command.querySelector('[data-slot="command-highlight"]')?.getBoundingClientRect()
        const under = [...command.querySelectorAll('[data-slot="command-item"]')].find(
          (item) => item.getBoundingClientRect().top === highlight?.top,
        )
        return under?.textContent ?? null
      })

    await row('Cut').hover()

    await expect.poll(slidTo).toBe('Cut')
    await expect(row('Cut')).toHaveAttribute('data-highlighted')
  })

  test('says no shortcut was found when a search matches no label', async ({ page }) => {
    await page.goto(view('command-11'), { waitUntil: 'networkidle' })

    await page.getByPlaceholder('Search labels, not keys…').fill('zzqx')

    await expect(page.getByRole('option')).toHaveCount(0)
    await expect(page.getByText('No shortcut found.')).toBeVisible()
  })
})

test.describe('Command on Windows', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })

  test('writes each shortcut out with the keys Windows has', async ({ page }) => {
    const shortcuts: [string, string, string][] = [
      ['command-1', 'Profile', 'Ctrl+P'],
      ['command-7', 'Undo', 'Ctrl+Shift+U'],
      ['command-12', 'الفوترة', 'Ctrl+B'],
      ['command-14', 'Settings', 'Ctrl+S'],
    ]

    for (const [example, item, keys] of shortcuts) {
      await page.goto(view(example), { waitUntil: 'networkidle' })

      await expect(page.getByRole('option', { name: item }).locator('kbd')).toHaveText(keys)
    }

    await page.goto(view('command-2'), { waitUntil: 'networkidle' })
    await expect(page.getByText('Press')).toHaveText('Press Ctrl+J')
  })
})

test('fits every example on the command page inside its preview, so none scrolls on a phone', async ({ page }) => {
  await page.goto('/duck-ui/components/command', { waitUntil: 'networkidle' })

  const scrolling = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.preview'))
      .filter((preview) => preview.scrollWidth > preview.clientWidth || preview.scrollHeight > preview.clientHeight)
      .map((preview) => preview.parentElement?.querySelector('a[href*="/view/"]')?.getAttribute('href')),
  )

  expect(scrolling).toEqual([])
})
