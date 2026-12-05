import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'

const PACKAGES = fileURLToPath(new URL('../../../../packages', import.meta.url))

const DUCK_UI = [
  'alert-dialog',
  'combobox',
  'command',
  'context-menu',
  'date-picker',
  'dialog',
  'drawer',
  'dropdown-menu',
  'hover-card',
  'menubar',
  'navigation-menu',
  'popover',
  'select',
  'sheet',
  'tooltip',
]

const PRIMITIVES = [
  'alert-dialog',
  'command-dialog',
  'context-menu',
  'dialog',
  'dropdown-menu',
  'hover-card',
  'menu',
  'menubar',
  'navigation-menu',
  'popover',
  'select',
  'sheet',
  'tooltip',
]

// A disabled select opens nothing, and a command list drawn inline has nothing to open.
const OPENS_NOTHING = ['select-6', 'select-disabled']

const EXAMPLES = [
  ...DUCK_UI.flatMap((name) => {
    const dir = join(PACKAGES, 'registry-examples/src', name)
    return readdirSync(dir)
      .filter((file) => file.endsWith('.tsx'))
      .filter((file) => name !== 'command' || readFileSync(join(dir, file), 'utf8').includes('CommandDialog'))
      .map((file) => file.replace(/\.tsx$/, ''))
  }),
  ...readdirSync(join(PACKAGES, 'registry-internals/src/internal-primitives')).filter((dir) =>
    PRIMITIVES.some((name) => dir === name || dir.startsWith(`${name}-`)),
  ),
]
  .filter((example) => !OPENS_NOTHING.includes(example))
  .sort()

const TRIGGER = ['[data-slot$="trigger"]', '[aria-haspopup]:not([data-slot$="item"])', '[aria-expanded="false"]']
  .map((selector) => `${selector}:not([disabled]):not([data-disabled]):visible`)
  .join(', ')

const PREPARE: Record<string, (page: Page) => Promise<void>> = {
  'context-menu-disabled': (page) => page.getByRole('button', { name: 'Use the custom menu' }).click(),
  'menubar-disabled': (page) => page.getByRole('button', { name: 'Enable the bar' }).click(),
}

const SHORTCUT: Record<string, string> = {
  'command-2': 'ControlOrMeta+j',
  'menu-shortcut-trigger': 'Control+.',
}

interface ILayer {
  entrance: number
  exit: number
  look: string
}

// Every frame from before the open: each content, overlay or viewport, and the frames it moved while open and while
// closing, its own or a layer's around it, as a sub menu's inside its parent. Opacity, transform and box together catch
// a CSS animation, a transition and a spring driven from script.
function record(page: Page) {
  return page.evaluate(() => {
    const layers = new Map<HTMLElement, ILayer>()
    Object.assign(window, { layers })
    const frame = () => {
      for (const element of document.querySelectorAll<HTMLElement>('[data-state]')) {
        if (layers.has(element) || element.hasAttribute('aria-expanded')) continue
        if (/(content|overlay|viewport)$/.test(element.dataset.slot ?? '') && /open/.test(element.dataset.state ?? ''))
          layers.set(element, { entrance: 0, exit: 0, look: '' })
      }
      for (const [element, layer] of layers) {
        if (!element.isConnected) continue
        const style = getComputedStyle(element)
        const box = element.getBoundingClientRect()
        const look = [style.opacity, style.transform, style.translate, style.scale, box.x, box.y, box.width, box.height]
          .map(String)
          .join()
        if (layer.look && look !== layer.look) {
          if (element.closest('[data-state="closed"]')) layer.exit += 1
          else layer.entrance += 1
        }
        layer.look = look
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
}

async function open(page: Page, example: string) {
  await page.goto(view(example), { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    const elsewhere = document.createElement('button')
    elsewhere.id = 'elsewhere'
    elsewhere.textContent = 'Elsewhere'
    Object.assign(elsewhere.style, { bottom: '0', left: '0', padding: '8px', position: 'fixed' })
    document.body.append(elsewhere)
  })
  await PREPARE[example]?.(page)
  await page.mouse.move(0, 0)
  await record(page)

  const triggers = page.locator(TRIGGER)
  const trigger = (await triggers.count()) ? triggers.first() : page.locator('button:visible').first()
  const shortcut = SHORTCUT[example]
  if (shortcut) await page.keyboard.press(shortcut)
  else if (example.startsWith('context-menu')) await trigger.click({ button: 'right' })
  else if (/^(tooltip|hover-card)/.test(example)) await trigger.hover()
  else await trigger.click()

  await page.waitForFunction(() => (window as unknown as { layers: Map<HTMLElement, ILayer> }).layers.size > 0, null, {
    timeout: 5000,
  })
}

// Each layer that animated in, as it went: animated out, closed at once, or kept open.
function outcomes(page: Page) {
  return page.evaluate(() =>
    Array.from((window as unknown as { layers: Map<HTMLElement, ILayer> }).layers)
      .filter(([, layer]) => layer.entrance >= 3)
      .map(([element, layer]) => {
        const kept = element.isConnected && element.dataset.state !== 'closed'
        return `${element.dataset.slot}: ${kept ? 'kept open' : layer.exit >= 3 ? 'animated out' : 'closed at once'}`
      }),
  )
}

async function clickElsewhere(page: Page) {
  await page.locator('#elsewhere').click({ force: true, position: { x: 4, y: 4 } })
  await page.waitForTimeout(1200)
  return outcomes(page)
}

test.describe('Exit animations', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1440, 'an exit plays the same at every width')

  for (const example of EXAMPLES) {
    test(`animates the ${example} example out when a click lands elsewhere, opened or still opening`, async ({
      page,
    }) => {
      await open(page, example)
      await page.waitForTimeout(600)
      const opened = await clickElsewhere(page)

      await open(page, example)
      await page.waitForTimeout(60)
      const opening = await clickElsewhere(page)

      expect({ opened, opening }).toEqual({
        opened: opened.map((layer) => layer.replace(/closed at once$/, 'animated out')),
        opening: opening.map((layer) => layer.replace(/closed at once$/, 'animated out')),
      })
    })
  }

  for (const example of ['menubar-1', 'menubar-11']) {
    test(`closes a menu of the ${example} example at once when the next one along the bar opens`, async ({ page }) => {
      await open(page, example)
      await page.waitForTimeout(600)

      await page.locator('[data-slot="menubar-trigger"]:visible').nth(1).hover()
      await page.waitForTimeout(1200)

      expect(await outcomes(page)).toEqual(['menubar-content: closed at once', 'menubar-content: kept open'])
    })
  }
})
