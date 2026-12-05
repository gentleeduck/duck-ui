import { expect, type Page, test } from '@playwright/test'
import { DOCS_PAGES, NO_TRANSITIONS } from '../pages'

interface IFocusStop {
  cuts: { by: string; sides: string }[]
  key: string
  name: string
}

// Runs in the page: the focused element's box grown by its outline and rings, against every ancestor whose overflow
// clips it, past the overflow-clip-margin it paints into. An absolutely placed box escapes the clip of the boxes below its containing block, and a fixed one escapes
// every clip below a transformed ancestor.
function measureFocusedRing(): IFocusStop | null {
  const el = document.activeElement as HTMLElement | null
  if (!el || el === document.body) return null

  const style = getComputedStyle(el)
  const reach = { bottom: 0, left: 0, right: 0, top: 0 }
  const outline = Number.parseFloat(style.outlineWidth)
  if (style.outlineStyle !== 'none' && outline > 0) {
    const out = outline + Number.parseFloat(style.outlineOffset)
    for (const side of ['bottom', 'left', 'right', 'top'] as const) reach[side] = Math.max(reach[side], out)
  }
  let insetRing = false
  for (const shadow of style.boxShadow === 'none' ? [] : style.boxShadow.split(/,(?![^(]*\))/)) {
    const inset = /\binset\b/.test(shadow)
    const colour = shadow.match(/[a-z-]+\([^)]*\)/)?.[0] ?? ''
    const alpha = colour.startsWith('rgba(')
      ? colour.match(/,\s*([\d.]+)\)$/)?.[1]
      : colour.match(/\/\s*([\d.]+)\)$/)?.[1]
    if (alpha !== undefined && Number(alpha) === 0) continue
    const [x = 0, y = 0, blur = 0, spread = 0] =
      shadow
        .replace(/[a-z-]+\([^)]*\)/g, '')
        .match(/-?[\d.]+px/g)
        ?.map(Number.parseFloat) ?? []
    if (spread <= 0) continue
    if (inset) {
      insetRing = true
      continue
    }
    const out = spread + blur / 2
    reach.left = Math.max(reach.left, out - x)
    reach.right = Math.max(reach.right, out + x)
    reach.top = Math.max(reach.top, out - y)
    reach.bottom = Math.max(reach.bottom, out + y)
  }

  const box = el.getBoundingClientRect()
  const ring = {
    bottom: box.bottom + reach.bottom,
    left: box.left - reach.left,
    right: box.right + reach.right,
    top: box.top - reach.top,
  }

  const holdsFixed = (s: CSSStyleDeclaration) =>
    s.transform !== 'none' ||
    s.filter !== 'none' ||
    s.perspective !== 'none' ||
    /paint|layout|strict|content/.test(s.contain) ||
    /transform|filter|perspective/.test(s.willChange)
  const escape = (s: CSSStyleDeclaration) =>
    s.position === 'absolute' ? 'absolute' : s.position === 'fixed' ? 'fixed' : null

  const cuts: IFocusStop['cuts'] = []
  // A ring drawn inside a control sits inside its border, so a border that shows runs along the ring's outside.
  const bordered = ['top', 'right', 'bottom', 'left'].filter((side) => {
    const colour = style.getPropertyValue(`border-${side}-color`)
    const clear = /^rgba\(.*,\s*0\)$|\/\s*0\)$|^transparent$/.test(colour)
    return Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 && !clear
  })
  if (insetRing && bordered.length)
    cuts.push({ by: 'its own border, outside the inset ring', sides: bordered.join(', ') })
  let escaping = escape(style)
  for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
    const s = getComputedStyle(a)
    if (escaping === 'absolute' && s.position === 'static' && !holdsFixed(s)) continue
    if (escaping === 'fixed' && !holdsFixed(s)) continue
    escaping = escape(s)

    const paints = /paint|strict|content/.test(s.contain)
    const clipX = s.overflowX !== 'visible' || paints
    const clipY = s.overflowY !== 'visible' || paints
    if (!clipX && !clipY) continue
    const margin = s.overflowX === 'clip' && s.overflowY === 'clip' ? Number.parseFloat(s.overflowClipMargin) || 0 : 0
    const frame = a.getBoundingClientRect()
    const left = frame.left + a.clientLeft - margin
    const top = frame.top + a.clientTop - margin
    const width = a.clientWidth + 2 * margin
    const height = a.clientHeight + 2 * margin
    const sides = [
      clipX && ring.left < left - 0.5 && `left ${(left - ring.left).toFixed(1)}px`,
      clipX && ring.right > left + width + 0.5 && `right ${(ring.right - left - width).toFixed(1)}px`,
      clipY && ring.top < top - 0.5 && `top ${(top - ring.top).toFixed(1)}px`,
      clipY && ring.bottom > top + height + 0.5 && `bottom ${(ring.bottom - top - height).toFixed(1)}px`,
    ].filter(Boolean)
    if (sides.length) {
      const slot = a.getAttribute('data-slot')
      cuts.push({
        by: `${a.tagName.toLowerCase()}${slot ? `[${slot}]` : ''}.${a.classList[0] ?? ''}`,
        sides: sides.join(', '),
      })
    }
  }

  const path: string[] = []
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
    path.unshift(`${n.tagName}${n.parentElement ? [...n.parentElement.children].indexOf(n) : 0}`)
  }
  const name = (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
  return { cuts, key: `${path.join('>')}|${name}`, name }
}

async function tabThrough(page: Page) {
  const seen = new Set<string>()
  const cut: string[] = []
  for (let press = 0; press < 2000; press++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(measureFocusedRing)
    if (!stop) continue
    if (seen.has(stop.key)) break
    seen.add(stop.key)
    for (const { by, sides } of stop.cuts) cut.push(`"${stop.name}" cut on the ${sides} by ${by}`)
  }
  return { cut, stops: seen.size }
}

test.describe('Docs focus rings', () => {
  for (const path of DOCS_PAGES) {
    test(`${path}: no box cuts off a focus ring`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' })
      // A ring fades in, and is measured at its full width.
      await page.addStyleTag({ content: NO_TRANSITIONS })

      const { cut, stops } = await tabThrough(page)

      expect(stops).toBeGreaterThan(10)
      expect(cut).toEqual([])
    })
  }
})
