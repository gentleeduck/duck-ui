import { expect, type Page, test } from '@playwright/test'
import { turnOf, view } from '../measure'
import { openDocsPage } from '../pages'

function backgroundOf(page: Page, className: string) {
  return page.evaluate((className) => {
    const probe = document.createElement('div')
    probe.className = className
    document.body.append(probe)
    const colour = getComputedStyle(probe).backgroundColor
    probe.remove()
    return colour
  }, className)
}

test.describe('Collapsible', () => {
  test('fits every example on the collapsible page inside its preview, clear of its toolbar, and never scrolls', async ({
    page,
  }) => {
    await openDocsPage(page, '/duck-ui/components/collapsible')

    const crowded = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.preview'))
        .filter((preview) => {
          const frame = preview.getBoundingClientRect()
          const toolbar = preview.parentElement
            ?.querySelector(':scope > [data-slot="button-group"]')
            ?.getBoundingClientRect()
          const parts = Array.from(preview.querySelectorAll('[data-slot="collapsible"], button'), (part) =>
            part.getBoundingClientRect(),
          ).filter((box) => box.width > 0)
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

  test('keeps every button of each example on one line', async ({ page }) => {
    const wrapped: string[] = []

    for (let example = 1; example <= 8; example++) {
      await page.goto(view(`collapsible-${example}`), { waitUntil: 'networkidle' })
      const buttons = await page.getByRole('button').evaluateAll((all) =>
        all.flatMap((button) => {
          const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT)
          for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const range = document.createRange()
            range.selectNodeContents(text)
            if (new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size > 1)
              return [button.textContent ?? '']
          }
          return []
        }),
      )
      wrapped.push(...buttons.map((text) => `collapsible-${example}: ${text}`))
    }

    expect(wrapped).toEqual([])
  })

  test('starts a written trigger label at its start edge, not in its middle', async ({ page }) => {
    const offsets: Record<string, number> = {}

    for (const example of ['collapsible-6']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      offsets[example] = await page.locator('[data-slot="collapsible-trigger"]').evaluate((trigger) => {
        const range = document.createRange()
        range.selectNodeContents(trigger)
        const start = trigger.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(trigger).paddingLeft)
        return Math.round(range.getBoundingClientRect().left - start)
      })
    }

    expect(offsets).toEqual({ 'collapsible-6': 0 })
  })

  test('marks the trigger active while its collapsible is open', async ({ page }) => {
    await page.goto(view('collapsible-2'), { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Toggle' })
    const fill = () => trigger.evaluate((button) => getComputedStyle(button).backgroundColor)

    await trigger.click()

    await expect.poll(fill).toBe(await backgroundOf(page, 'bg-accent'))
  })

  test('closes a padded, bordered content kept in the page to no height, and opens it once allowed', async ({
    page,
  }) => {
    await page.goto(view('collapsible-4'), { waitUntil: 'networkidle' })
    const content = page.locator('[data-slot="collapsible-content"]')
    const height = () => content.evaluate((section) => section.getBoundingClientRect().height)
    const trigger = page.getByRole('button', { name: 'Advanced settings' })

    expect(await height()).toBe(0)
    await trigger.click()
    await page.waitForTimeout(300)
    expect(await height()).toBe(0)

    await page.getByLabel('I have read the warning').check()
    await trigger.click()

    await expect.poll(height).toBeGreaterThan(40)
    await expect(content.getByText('Kept in the page while closed')).toBeVisible()
  })

  test('leaves no space under a closed collapsible, before it is opened and once it closes again', async ({ page }) => {
    const trailing = () =>
      page
        .locator('[data-slot="collapsible"]')
        .first()
        .evaluate((root) => {
          const shown = Array.from(root.children, (child) => child.getBoundingClientRect()).filter(
            (box) => box.height > 0,
          )
          const { borderBottomWidth, paddingBottom } = getComputedStyle(root)
          return Math.round(
            root.getBoundingClientRect().bottom -
              Math.max(...shown.map((box) => box.bottom)) -
              Number.parseFloat(borderBottomWidth) -
              Number.parseFloat(paddingBottom),
          )
        })
    const spaced: string[] = []

    for (let example = 1; example <= 8; example++) {
      await page.goto(view(`collapsible-${example}`), { waitUntil: 'networkidle' })
      const space = await trailing()
      if (space !== 0) spaced.push(`collapsible-${example} at rest: ${space}`)
    }
    for (const example of ['collapsible-1', 'collapsible-8']) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      const trigger = page.locator('[data-slot="collapsible-trigger"]').first()
      await trigger.click()
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      await page.waitForTimeout(500)
      await trigger.click()
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
      await page.waitForTimeout(500)
      const space = await trailing()
      if (space !== 0) spaced.push(`${example} closed again: ${space}`)
    }

    expect(spaced).toEqual([])
  })

  test('turns the chevron of an open folder in the file tree block, and back once it closes', async ({
    page,
    viewport,
  }) => {
    test.skip((viewport?.width ?? 0) < 768, 'a phone opens the sidebar in a drawer')
    await page.goto(view('sidebar-11'), { waitUntil: 'networkidle' })
    const folder = page.getByRole('button', { name: 'components', exact: true })
    const chevron = folder.locator('svg').first()

    await expect(folder).toHaveAttribute('aria-expanded', 'true')
    await expect.poll(() => turnOf(chevron)).toBe(90)

    await folder.click()

    await expect(folder).toHaveAttribute('aria-expanded', 'false')
    await expect.poll(() => turnOf(chevron)).toBe(0)
  })

  test('shows a reader what each button of the refs example did: the notes open, the toggle ringed, the section scrolled to', async ({
    page,
  }) => {
    await page.goto('/duck-ui/components/collapsible', { waitUntil: 'networkidle' })
    const section = page.locator('[data-slot="collapsible"]', {
      has: page.getByRole('button', { name: 'Focus the toggle' }),
    })
    const middleOffset = () =>
      section.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return Math.abs(box.top + box.height / 2 - window.innerHeight / 2)
      })
    await section.evaluate((element) => {
      const box = element.getBoundingClientRect()
      window.scrollBy(0, box.bottom - window.innerHeight + 8)
    })

    await page.getByRole('button', { name: 'Show the notes' }).click()
    await page.getByRole('button', { name: 'Focus the toggle' }).click()
    const ringed = await section
      .locator('[data-slot="collapsible-trigger"]')
      .evaluate((trigger) => trigger === document.activeElement && trigger.matches(':focus-visible'))
    await page.getByRole('button', { name: 'Scroll to the section' }).click()

    await expect(section).toHaveAttribute('data-open', 'true')
    expect(ringed).toBe(true)
    await expect.poll(middleOffset).toBeLessThan(1)
  })
})
