import { createRequire } from 'node:module'
import { expect, type Page, test } from '@playwright/test'
import { DOCS_PAGES, NO_TRANSITIONS } from '../pages'

const axeSource: string = createRequire(import.meta.url)('axe-core').source

// Runs in the page after axe: drops the reports a browser contradicts.
function dropContradicted(violations: { id: string; nodes: { target: string[] }[] }[]) {
  const at = (target: string[]) => document.querySelector(target.join(' ')) as HTMLElement | null
  const keep = (id: string, el: HTMLElement | null) => {
    if (!el) return true
    // A label that both wraps the control and points at it names it in every browser; axe reads only the wrap.
    if ((id === 'button-name' || id === 'label') && (el as HTMLInputElement).labels?.length) return false
    // WCAG exempts disabled controls from contrast.
    if (id === 'color-contrast' && el.closest('[data-disabled="true"], :disabled')) return false
    // A command list is scrolled by the arrow keys from its input, which move the active option.
    if (
      id === 'scrollable-region-focusable' &&
      el.querySelector('[role="listbox"][aria-activedescendant], [data-slot="command-list"]')
    )
      return false
    return true
  }
  return violations
    .map((v) => ({ id: v.id, targets: v.nodes.filter((n) => keep(v.id, at(n.target))).map((n) => n.target.join(' ')) }))
    .filter((v) => v.targets.length)
}

// The typography examples are headings, shown at every level, and the accordion page's first example sits under the
// page title, so a heading level there skips by what the page demonstrates.
const HEADINGS_AS_SUBJECT = new Set(['/duck-ui/components/typography', '/duck-ui/components/accordion'])

async function load(page: Page, path: string, scheme: 'dark' | 'light') {
  await page.emulateMedia({ colorScheme: scheme })
  await page.goto(path, { waitUntil: 'networkidle' })
  // Contrast is read once the text has faded in.
  await page.addStyleTag({
    content: `${NO_TRANSITIONS} *, *::before, *::after { animation-duration: 0s !important }`,
  })
  await page.addScriptTag({ content: axeSource })
}

async function audit(page: Page, path: string) {
  // A spinner or an indeterminate bar runs forever, so only the animations that end are waited out.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((animation) => animation.playState !== 'running' || animation.effect?.getTiming().iterations === Infinity),
  )
  const violations = await page.evaluate(async () => {
    const result = await Reflect.get(window, 'axe').run(
      // The breakpoint badge renders in development only, and an open popup sits outside every landmark by design.
      { exclude: [['[data-tailwind-indicator]'], ['[data-slot="popper-content-wrapper"]']] },
      { resultTypes: ['violations'] },
    )
    return result.violations
  })
  return (await page.evaluate(dropContradicted, violations)).filter(
    (violation) => !(violation.id === 'heading-order' && HEADINGS_AS_SUBJECT.has(path)),
  )
}

test.describe('Docs accessibility', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'axe reads the same markup at every width')

  for (const path of DOCS_PAGES) {
    for (const scheme of ['dark', 'light'] as const) {
      test(`${path} (${scheme}): axe finds nothing`, async ({ page }) => {
        await load(page, path, scheme)

        expect(await audit(page, path)).toEqual([])
      })
    }
  }
})

const OPENED_PAGES = ['/duck-ui/components/alert-dialog']
const TRIGGERS = '[role="tabpanel"] [data-slot="dialog-trigger"]:visible'
const OPEN = '[role$="dialog"][data-state="open"]'

// What an open overlay leaves behind is read only while it is open: the trigger it restyles and the page it hides.
test.describe('Docs accessibility with each example open', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'axe reads the same markup at every width')

  for (const path of OPENED_PAGES) {
    for (const scheme of ['dark', 'light'] as const) {
      test(`${path} (${scheme}): axe finds nothing with each example open`, async ({ page }) => {
        await load(page, path, scheme)
        const count = await page.locator(TRIGGERS).count()
        const reported: Record<string, Awaited<ReturnType<typeof audit>>> = {}

        for (let i = 0; i < count; i++) {
          const trigger = page.locator(TRIGGERS).nth(i)
          const name = `${i + 1}. ${(await trigger.textContent())?.trim()}`
          await trigger.click()
          // A motion example fades in on a spring rather than a CSS animation, so its opacity is waited out.
          await expect(page.locator(OPEN).first()).toHaveCSS('opacity', '1')
          const found = await audit(page, path)
          if (found.length) reported[name] = found
          for (let presses = 0; presses < 3 && (await page.locator(OPEN).count()); presses++) {
            await page.keyboard.press('Escape')
          }
          // A required alert dialog ignores Escape.
          if (await page.locator(OPEN).count()) await load(page, path, scheme)
        }

        expect([count > 0, reported]).toEqual([true, {}])
      })
    }
  }
})
