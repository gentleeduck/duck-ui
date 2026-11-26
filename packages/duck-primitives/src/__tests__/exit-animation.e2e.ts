import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, type Page, test } from '@playwright/test'
import { visitStoryById } from './e2e-helpers'

const FILES = [
  'alert-dialog/__stories__/alert-dialog.stories.tsx',
  'context-menu/__stories__/context-menu.stories.tsx',
  'dialog/__stories__/dialog.stories.tsx',
  'drawer/__stories__/drawer.stories.tsx',
  'drawer/__stories__/drawer.vaul.stories.tsx',
  'dropdown-menu/__stories__/dropdown-menu.stories.tsx',
  'hover-card/__stories__/hover-card.stories.tsx',
  'menu/__stories__/menu.stories.tsx',
  'menubar/__stories__/menubar.stories.tsx',
  'navigation-menu/__stories__/navigation-menu.stories.tsx',
  'popover/__stories__/popover.stories.tsx',
  'select/__stories__/select.stories.tsx',
  'sheet/__stories__/sheet.stories.tsx',
  'tooltip/__stories__/tooltip.stories.tsx',
]

// Each opens its layer in an iframe, a shadow root or a dialog this harness does not drive, and none of them animates.
const UNDRIVEN = [
  'components-contextmenu--dismisses-only-context-menu-inside-dialog',
  'components-hovercard--in-iframe',
  'components-hovercard--in-shadow-root',
  'components-select--cypress-shadow-dom',
  'components-select--hosts',
]

const kebab = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const STORIES = FILES.flatMap((file) => {
  const source = readFileSync(fileURLToPath(new URL(`../${file}`, import.meta.url)), 'utf8')
  const title = kebab(source.match(/title: '([^']+)'/)?.[1] ?? file)
  return Array.from(
    source.matchAll(/^export (?:const|function) ([A-Z]\w*)/gm),
    ([, name]) => `${title}--${kebab((name ?? '').replace(/([a-z0-9])([A-Z])/g, '$1 $2'))}`,
  )
}).filter((id) => !UNDRIVEN.includes(id))

const TRIGGER = ['[data-slot$="trigger"]', '[aria-haspopup]:not([data-slot$="item"])', '[aria-expanded="false"]']
  .map((selector) => `${selector}:not([disabled]):not([data-disabled]):visible`)
  .join(', ')

interface ILayer {
  entrance: number
  exit: number
  look: string
}

// The same record as the docs' exit test: every content, overlay or viewport from before the open, and the frames it
// moved while open and while closing.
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

const layerCount = (page: Page) =>
  page.evaluate(() => (window as unknown as { layers: Map<HTMLElement, ILayer> }).layers.size)

// Whether the story opened its layer itself, on load, so there is no opening to interrupt.
async function open(page: Page, id: string) {
  await visitStoryById(page, id)
  await page.mouse.move(0, 0)
  await record(page)
  await page.waitForTimeout(700)
  if (await layerCount(page)) return 'on load'

  const triggers = page.locator(TRIGGER)
  const trigger = (await triggers.count()) ? triggers.first() : page.locator('button:visible').first()
  if (id.startsWith('components-contextmenu')) await trigger.click({ button: 'right' })
  else if (/^components-(tooltip|hovercard)/.test(id)) await trigger.hover()
  else await trigger.click()

  await expect.poll(() => layerCount(page), { timeout: 5000 }).toBeGreaterThan(0)
  return 'by its trigger'
}

// A press at the top corner, clear of every story's trigger and of a drawer rising from the bottom.
async function clickElsewhere(page: Page) {
  await page.mouse.click(3, 3)
  await page.waitForTimeout(1200)
  return page.evaluate(() =>
    Array.from((window as unknown as { layers: Map<HTMLElement, ILayer> }).layers)
      .filter(([, layer]) => layer.entrance >= 3)
      .map(([element, layer]) => {
        const kept = element.isConnected && element.dataset.state !== 'closed'
        return `${element.dataset.slot}: ${kept ? 'kept open' : layer.exit >= 3 ? 'animated out' : 'closed at once'}`
      }),
  )
}

test.describe('Exit animations', () => {
  for (const id of STORIES) {
    test(`animates the ${id} story out when a click lands elsewhere, opened or still opening`, async ({ page }) => {
      const onLoad = (await open(page, id)) === 'on load'
      await page.waitForTimeout(600)
      const settled = await clickElsewhere(page)

      const opening = onLoad
        ? []
        : await open(page, id)
            .then(() => page.waitForTimeout(60))
            .then(() => clickElsewhere(page))

      expect({ opening, settled }).toEqual({
        opening: opening.map((layer) => layer.replace(/closed at once$/, 'animated out')),
        settled: settled.map((layer) => layer.replace(/closed at once$/, 'animated out')),
      })
    })
  }
})
