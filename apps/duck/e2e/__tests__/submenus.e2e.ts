import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'

function sampleClipping(page: Page) {
  return page.evaluateHandle(() => {
    const clipped = () =>
      [...document.querySelectorAll<HTMLElement>('[role="menu"], [role="menu"] *')].flatMap((box) => {
        const style = getComputedStyle(box)
        if (style.overflowX === 'visible' && style.overflowY === 'visible') return []
        const wide = box.scrollWidth - box.clientWidth
        const tall = box.scrollHeight - box.clientHeight
        return wide > 0 || tall > 0 ? [`${box.dataset.slot ?? box.tagName} ${wide}x${tall}`] : []
      })
    const atRest = clipped()
    const seen = new Set<string>()
    const end = performance.now() + 400
    return {
      done: new Promise<string[]>((resolve) => {
        const frame = () => {
          for (const line of clipped()) if (!atRest.includes(line)) seen.add(line)
          if (performance.now() < end) requestAnimationFrame(frame)
          else resolve([...seen])
        }
        requestAnimationFrame(frame)
      }),
    }
  })
}

test('closes each menu around a submenu item chosen in it without clipping the submenu or scrolling', async ({
  page,
}) => {
  const menus: [string, () => Promise<void>, string, string][] = [
    ['menubar-1', () => page.getByRole('menuitem', { name: 'File', exact: true }).click(), 'Share', 'Email link'],
    [
      'dropdown-menu-1',
      () => page.locator('[data-slot="dropdown-menu-trigger"]').first().click(),
      'Invite users',
      'Email',
    ],
    [
      'context-menu-1',
      () => page.locator('[data-slot="context-menu-trigger"]').click({ button: 'right' }),
      'More Tools',
      'Developer Tools',
    ],
  ]

  for (const [example, open, submenu, item] of menus) {
    await page.goto(view(example), { waitUntil: 'networkidle' })
    await open()
    await page.getByRole('menuitem', { name: submenu, exact: true }).click()
    const choice = page.getByRole('menuitem', { name: item, exact: true })
    await choice.evaluate((node) =>
      Promise.all(
        (node.closest('[role="menu"]') as HTMLElement).getAnimations().map((animation) => animation.finished),
      ),
    )

    const sampling = await sampleClipping(page)
    await choice.click()

    expect.soft(await sampling.evaluate((sample) => sample.done), example).toEqual([])
  }
})
