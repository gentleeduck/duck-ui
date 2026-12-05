import { expect, type Page, test } from '@playwright/test'

async function openSearch(page: Page) {
  await page.goto('/duck-ui/components/command', { waitUntil: 'networkidle' })
  const dialog = page.getByRole('dialog', { name: 'Search docs' })
  await page.getByRole('button', { name: 'Search documentation' }).click()
  await expect(dialog.getByRole('option').first()).toBeVisible()
  // Every box measured while the dialog zooms in is scaled.
  await dialog.evaluate((content) =>
    Promise.all(content.getAnimations().map((animation) => animation.finished.catch(() => undefined))).then(
      () => undefined,
    ),
  )
  return dialog
}

const highlightedRows = (page: Page) =>
  page.getByRole('dialog').evaluate((dialog) => {
    const rows = [...dialog.querySelectorAll('[data-slot="command-item"][data-highlighted]')]
    const highlight = dialog.querySelector('[data-slot="command-highlight"]')?.getBoundingClientRect()
    return rows.map((row) => {
      const box = row.getBoundingClientRect()
      const covered = highlight !== undefined && box.top === highlight.top && box.height === highlight.height
      return `${row.textContent}${covered ? '' : ' (not under the highlight)'}`
    })
  })

test.describe('Search', () => {
  test('fetches nothing for the menu until it is wanted, then opens on Mod+K', async ({ page }) => {
    const fetched: string[] = []
    page.on('request', (request) => {
      if (/\/command-menu-[\w-]+\.js$/.test(request.url())) fetched.push(request.url())
    })
    await page.goto('/duck-ui/components/command', { waitUntil: 'networkidle' })

    expect(fetched).toEqual([])

    await page.keyboard.press('ControlOrMeta+k')

    await expect(page.getByRole('dialog', { name: 'Search docs' }).getByRole('option').first()).toBeVisible()
  })

  test('draws the highlight on the one row the arrow keys reach, deep in the list', async ({ page }) => {
    await openSearch(page)

    for (let press = 0; press < 12; press++) await page.keyboard.press('ArrowDown')

    await expect.poll(() => highlightedRows(page)).toEqual(['TanStack Router'])
  })

  test('starts a search at its first result after the list has scrolled, and Enter opens it', async ({ page }) => {
    await openSearch(page)
    for (let press = 0; press < 30; press++) await page.keyboard.press('ArrowDown')

    await page.keyboard.type('dialog')

    await expect.poll(() => highlightedRows(page)).toEqual(['Dialog'])
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/duck-ui\/components\/dialog$/)
  })

  test('leaves no empty space above the first row or under the last part of the dialog', async ({ page }) => {
    const dialog = await openSearch(page)

    const gaps = await dialog.evaluate((content) => {
      const command = content.querySelector<HTMLElement>('[data-slot="command"]')
      const list = content.querySelector('[data-slot="command-list"]')
      const firstRow = [...(list?.children ?? [])].find((row) => row.textContent?.trim())
      if (!command || !list || !firstRow) return null
      const shown = [...command.children].filter((part) => part.getBoundingClientRect().height > 0)
      const last = shown[shown.length - 1]?.getBoundingClientRect().bottom ?? 0
      // Rounds -0.4 to 0 rather than -0, which toEqual tells apart.
      const px = (value: number) => Math.round(value) + 0
      const style = getComputedStyle(content)
      const inside = content.getBoundingClientRect().bottom - Number.parseFloat(style.borderBottomWidth)
      return {
        above: px(firstRow.getBoundingClientRect().top - list.getBoundingClientRect().top),
        under: px(inside - last - Number.parseFloat(getComputedStyle(command).paddingBottom)),
      }
    })

    expect(gaps).toEqual({ above: 0, under: 0 })
  })

  test('shows whole rows, and sets the footer buttons in as far as the search box', async ({ page }) => {
    const dialog = await openSearch(page)
    const footerShown = (page.viewportSize()?.width ?? 0) >= 1024

    const layout = await dialog.evaluate((content) => {
      const px = (value: number) => Math.round(value) + 0
      const command = content.querySelector('[data-slot="command"]')
      const row = content.querySelector('[data-slot="command-item"]')?.getBoundingClientRect()
      const search = content.querySelector('[data-slot="command-input-wrapper"]')?.getBoundingClientRect()
      let viewport = content.querySelector('[data-slot="command-list"]')?.parentElement ?? null
      while (viewport && !/auto|scroll/.test(getComputedStyle(viewport).overflowY)) viewport = viewport.parentElement
      if (!command || !row || !search || !viewport) return null
      const outer = command.getBoundingClientRect()
      const footer = command.lastElementChild
      const buttons = [...(footer?.querySelectorAll('button') ?? [])].map((button) => button.getBoundingClientRect())
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      const shown = footer?.checkVisibility() && first && last
      return {
        partRow: px(viewport.clientHeight % row.height),
        footer: shown
          ? {
              above: px(
                first.top -
                  footer.getBoundingClientRect().top -
                  Number.parseFloat(getComputedStyle(footer).borderTopWidth),
              ),
              below: px(outer.bottom - first.bottom),
              left: px(first.left - search.left),
              right: px(search.right - last.right),
            }
          : null,
        inset: px(search.top - outer.top),
      }
    })

    expect(layout).toEqual({
      partRow: 0,
      footer: footerShown ? { above: 4, below: 4, left: 0, right: 0 } : null,
      inset: 4,
    })
  })

  test('finds a page in the group drawn without a heading', async ({ page }) => {
    await openSearch(page)

    await page.keyboard.type('theming')

    await expect.poll(() => highlightedRows(page)).toEqual(['Theming'])
  })

  test('says nothing matched a search with no results', async ({ page }) => {
    const dialog = await openSearch(page)

    await page.keyboard.type('zzzzqq')

    await expect(dialog.getByText('No results found.')).toBeVisible()
  })
})
