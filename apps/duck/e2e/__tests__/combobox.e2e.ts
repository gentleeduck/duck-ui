import { expect, test } from '@playwright/test'
import { screenMarginsOf, view } from '../measure'
import { openDocsPage } from '../pages'

test.describe('Combobox', () => {
  test('fits every example on the combobox page inside its preview, clear of its toolbar, and never scrolls', async ({
    page,
  }) => {
    await openDocsPage(page, '/duck-ui/components/combobox')

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview'))
        .filter((preview) => {
          const frame = preview.getBoundingClientRect()
          const toolbar = preview.parentElement
            ?.querySelector(':scope > [data-slot="button-group"]')
            ?.getBoundingClientRect()
          const parts = Array.from(preview.querySelectorAll('*'))
            .filter(
              (part) =>
                part.matches('button, input, [role="combobox"]') ||
                Array.from(part.childNodes).some(
                  (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
                ),
            )
            .map((part) => part.getBoundingClientRect())
            .filter((box) => box.width > 0)
          const outside = parts.some((box) => box.left < frame.left - 0.5 || box.right > frame.right + 0.5)
          const under = parts.some(
            (box) =>
              toolbar !== undefined &&
              box.top < toolbar.bottom &&
              box.bottom > toolbar.top &&
              box.left < toolbar.right &&
              box.right > toolbar.left,
          )
          return (
            outside || under || preview.scrollWidth > preview.clientWidth || preview.scrollHeight > preview.clientHeight
          )
        })
        .map((preview) => preview.parentElement?.querySelector('a[href*="/view/"]')?.getAttribute('href')),
    )

    expect(crowded).toEqual([])
  })

  test('names the trigger of every Combobox example as a combobox, which shows what it holds', async ({ page }) => {
    const triggers = [
      ['combobox-7', 'Framework', 'Select framework…'],
      ['combobox-8', 'Status', 'StatusTodoIn progress'],
      ['combobox-9', 'Size', 'Size'],
      ['combobox-10', 'Toppings', 'Mushroom'],
      ['combobox-12', 'Region', 'Select a region…'],
      ['combobox-13', 'Frameworks', 'Select frameworks…'],
    ]

    for (const [example, name, text] of triggers) {
      await page.goto(view(example), { waitUntil: 'networkidle' })

      await expect(page.getByRole('combobox', { name, exact: true })).toHaveText(text)
    }
  })

  test('draws a separator before the picks only after trigger text of its own', async ({ page }) => {
    const separators = async (example: string) => {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      return page.getByRole('combobox').locator('[data-slot="separator"]').count()
    }

    expect([await separators('combobox-8'), await separators('combobox-10')]).toEqual([1, 0])
  })

  test('opens a list wide enough for its labels under a trigger narrower than they are', async ({ page }) => {
    await page.goto(view('combobox-9'), { waitUntil: 'networkidle' })

    await page.getByRole('combobox', { name: 'Size', exact: true }).click()

    const options = page.getByRole('option')
    await expect(options).toHaveText(['Small', 'Medium', 'Large'])
    await expect
      .poll(() =>
        options.evaluateAll(
          (items) =>
            items.filter(
              (item) =>
                item.getBoundingClientRect().right > (item.parentElement?.getBoundingClientRect().right ?? 0) + 0.5 ||
                item.scrollWidth > item.clientWidth,
            ).length,
        ),
      )
      .toBe(0)
  })

  test('draws a trigger that shows its value as a select, outlined with a chevron, as wide as the list it opens', async ({
    page,
  }) => {
    const looks: Record<string, [string, boolean, boolean]> = {}

    for (const [example, name] of [
      ['combobox-7', 'Framework'],
      ['combobox-10', 'Toppings'],
      ['combobox-12', 'Region'],
      ['combobox-13', 'Frameworks'],
    ]) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      const trigger = page.getByRole('combobox', { name, exact: true })
      await trigger.click()
      const list = page.locator('[data-slot="popover-content"]')
      await expect(list).toBeVisible()

      const width = await list.evaluate((content) => (content as HTMLElement).offsetWidth)
      looks[example] = await trigger.evaluate(
        (button, width) => [
          getComputedStyle(button).borderStyle,
          button.querySelector('.lucide-chevrons-up-down') !== null,
          (button as HTMLElement).offsetWidth === width,
        ],
        width,
      )
    }

    expect(looks).toEqual({
      'combobox-7': ['solid', true, true],
      'combobox-10': ['solid', true, true],
      'combobox-12': ['solid', true, true],
      'combobox-13': ['solid', true, true],
    })
  })

  test('fades the rows of the motion combobox in as they are, never blurred or scaled', async ({ page }) => {
    await page.goto(view('combobox-13'), { waitUntil: 'networkidle' })
    const watched = page.evaluate(
      () =>
        new Promise<{ looks: string[]; faded: boolean }>((resolve) => {
          const looks = new Set<string>()
          let faded = false
          const started = performance.now()
          const watch = () => {
            for (const row of document.querySelectorAll('[data-slot="command-item"]')) {
              const { filter, opacity, transform } = getComputedStyle(row)
              looks.add(`${filter} ${transform}`)
              faded ||= Number(opacity) < 0.5
            }
            if (performance.now() - started < 800) requestAnimationFrame(watch)
            else resolve({ faded, looks: [...looks] })
          }
          requestAnimationFrame(watch)
        }),
    )

    await page.getByRole('combobox', { name: 'Frameworks', exact: true }).click()

    expect(await watched).toEqual({ faded: true, looks: ['none none'] })
  })

  test('opens the form example as wide as its trigger, on screen, searching languages', async ({ page }) => {
    await page.goto(view('combobox-6'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('combobox', { name: 'Language', exact: true })

    await trigger.click()

    const list = page.locator('[data-slot="popover-content"]')
    const edges = (target: typeof list) =>
      target.evaluate((el) => {
        const box = el.getBoundingClientRect()
        return [Math.round(box.width), box.right <= document.documentElement.clientWidth]
      })
    await expect.poll(() => edges(list)).toEqual(await edges(trigger))

    await list.getByPlaceholder('Search language…').fill('Klingon')

    await expect(list.getByText('No language found.')).toBeVisible()
  })

  test("names the form example's list after the field it fills", async ({ page }) => {
    await page.goto(view('combobox-6'), { waitUntil: 'networkidle' })

    await page.getByRole('combobox', { name: 'Language', exact: true }).click()

    await expect(page.getByRole('dialog', { name: 'Language', exact: true })).toBeVisible()
  })

  test("keeps the menu example's menu and its label submenu a margin inside the screen", async ({ page }) => {
    await page.goto(view('combobox-4'), { waitUntil: 'networkidle' })

    await page.getByRole('button', { name: 'More actions' }).click()
    await page.getByRole('menuitem', { name: 'Apply label' }).click()
    await expect(page.getByRole('menu')).toHaveCount(2)

    expect(Math.min(...(await screenMarginsOf(page, '[role="menu"]')))).toBeGreaterThanOrEqual(10)
  })

  test('says nothing matched in a list that fits the message, with nothing to scroll', async ({ page }) => {
    await page.goto(view('combobox-1'), { waitUntil: 'networkidle' })
    await page.getByRole('combobox', { name: 'Framework', exact: true }).click()
    const list = page.locator('[data-slot="popover-content"]')

    await list.getByPlaceholder('Search framework…').fill('zzz')

    await expect(list.getByText('No framework found.')).toBeVisible()
    await expect
      .poll(() =>
        list.evaluate(
          (content) =>
            [content, ...content.querySelectorAll('*')].filter(
              (box) => /auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 1,
            ).length,
        ),
      )
      .toBe(0)
  })
})

test.describe('Combobox on Windows', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })

  test("writes the menu example's delete shortcut with the keys Windows has", async ({ page }) => {
    await page.goto(view('combobox-4'), { waitUntil: 'networkidle' })

    await page.getByRole('button').first().click()

    await expect(page.getByRole('menuitem', { name: /Delete/ })).toHaveText('DeleteCtrl+Backspace')
  })
})
