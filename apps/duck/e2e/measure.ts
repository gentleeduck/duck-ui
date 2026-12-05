import type { Locator, Page } from '@playwright/test'

export const view = (example: string) => `/view/${example}`

// A popup zooms in from 95%, so its box is read once every animation has ended.
export async function screenMarginsOf(page: Page, selector: string) {
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))
  return page.locator(selector).evaluateAll((found) =>
    found.map((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect()
      return Math.round(Math.min(left, top, innerWidth - right, innerHeight - bottom))
    }),
  )
}

// Tailwind turns an icon with `rotate`, motion with `transform`; both read here as degrees.
export function turnOf(target: Locator) {
  return target.evaluate((el) => {
    const style = getComputedStyle(el)
    if (style.rotate && style.rotate !== 'none') return Math.round(Number.parseFloat(style.rotate))
    const matrix = style.transform
      .match(/matrix\(([^)]+)\)/)?.[1]
      ?.split(',')
      .map(Number)
    return matrix ? Math.round((Math.atan2(matrix[1] ?? 0, matrix[0] ?? 1) * 180) / Math.PI) : 0
  })
}

// What a keyboard user sees around the focused element: the browser's outline, the theme's ring, or both.
export function focusMarksOf(target: Locator) {
  return target.evaluate((el) => {
    const style = getComputedStyle(el)
    const outline = style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0
    const ring = (style.boxShadow === 'none' ? [] : style.boxShadow.split(/,(?![^(]*\))/)).some((shadow) => {
      const colour = shadow.match(/[a-z-]+\([^)]*\)/)?.[0] ?? ''
      const alpha = colour.startsWith('rgba(')
        ? colour.match(/,\s*([\d.]+)\)$/)?.[1]
        : colour.match(/\/\s*([\d.]+)\)$/)?.[1]
      const spread = shadow.replace(/[a-z-]+\([^)]*\)/g, '').match(/-?[\d.]+px/g)?.[3]
      return Number.parseFloat(spread ?? '0') > 0 && (alpha === undefined || Number(alpha) > 0)
    })
    return { outline, ring }
  })
}

// Every frame from the page's first, so an entrance is read from where it starts rather than whenever the test looks.
export async function recordOpacities(page: Page, selector: string) {
  await page.addInitScript((selector) => {
    const frames: number[][] = []
    Object.assign(window, { opacities: frames })
    let first: number | undefined
    // Five seconds from the first match, not from load: a page in a full parallel run can take longer than that to draw.
    const record = (now: number) => {
      const found = document.querySelectorAll(selector)
      if (found.length) {
        first ??= now
        frames.push(Array.from(found, (element) => Number(getComputedStyle(element).opacity)))
      }
      if (first === undefined || now - first < 5000) requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
  }, selector)
  return () => page.evaluate(() => (window as unknown as { opacities: number[][] }).opacities)
}

type Box = { height: number; width: number; x: number; y: number }

async function lightnessOf(page: Page, box: Box, share: number) {
  const shot = await page.screenshot({ clip: box })
  return page.evaluate(
    async ({ share, source }) => {
      const image = new Image()
      image.src = source
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d') as CanvasRenderingContext2D
      context.drawImage(image, 0, 0)
      const { data } = context.getImageData(0, 0, image.width, image.height)
      const lightness: number[] = []
      for (let index = 0; index < data.length; index += 4)
        lightness.push(0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2])
      return lightness.sort((a, b) => a - b)[Math.floor(lightness.length * share)]
    },
    { share, source: `data:image/png;base64,${shot.toString('base64')}` },
  )
}

// How far a trigger shows through the dialog fading over it, against the page beside the trigger: the lightness gap
// at each moment given, in milliseconds. A share of 0.5 reads the trigger's fill, and 0.05 its label's darkest pixels.
export async function showingThrough(page: Page, trigger: Locator) {
  const box = (await trigger.boundingBox()) as Box
  const under = { height: box.height - 8, width: 48, x: box.x + box.width / 2 - 24, y: box.y + 4 }
  const beside = { ...under, x: box.x - under.width - 8 }
  return async (moments: number[], share: number) => {
    // The dialog's own text and buttons hidden, so both boxes read only its surface and what shows through it.
    await page.evaluate(() => {
      for (const child of document.querySelector('[role="dialog"], [role="alertdialog"]')?.children ?? [])
        (child as HTMLElement).style.opacity = '0'
    })
    const gaps: number[] = []
    for (const at of moments) {
      await page.evaluate((at) => {
        for (const animation of document.getAnimations()) {
          animation.pause()
          animation.currentTime = at
        }
      }, at)
      gaps.push(
        Math.round(Math.abs((await lightnessOf(page, beside, share)) - (await lightnessOf(page, under, share)))),
      )
    }
    await page.evaluate(() => {
      for (const animation of document.getAnimations()) animation.finish()
    })
    return gaps
  }
}
