import { expect, type Page, test } from '@playwright/test'
import { view } from '../measure'

// The drawer and its overlay one 60Hz frame apart, through the animation the last press started.
function framesOf(page: Page) {
  return page.evaluate(() => {
    const content = document.querySelector('[role="dialog"]') as HTMLElement
    const overlay = document.querySelector('[data-slot="drawer-overlay"]') as HTMLElement
    const animations = document.getAnimations()
    const length = Math.max(...animations.map((animation) => Number(animation.effect?.getComputedTiming().endTime)))
    const frames: { at: number; overlay: number; showing: number }[] = []
    // Short of the end, where an animation that has finished no longer holds the element.
    for (let at = 0; at < length - 1; at += 1000 / 60) {
      for (const animation of animations) {
        animation.pause()
        animation.currentTime = at
      }
      const box = content.getBoundingClientRect()
      frames.push({
        at,
        overlay: Number(getComputedStyle(overlay).opacity),
        showing: Math.max(0, window.innerHeight - box.top) / box.height,
      })
    }
    for (const animation of animations) animation.finish()
    return frames
  })
}

const steepestStep = (frames: { overlay: number }[]) =>
  Math.max(...frames.slice(1).map((frame, index) => Math.abs(frame.overlay - frames[index].overlay)))

// A finger flicking the drawer's title down 150px in three moves 16ms apart, about 3px per ms at most, then how fast the finger went and how fast the
// drawer sets off once it lets go, read off its exit paused over its first 50ms, in px per ms.
async function flick(page: Page) {
  // The mouse that opened the drawer rests over it, and the drawer moving under it ends the drag with a pointerout.
  await page.mouse.move(5, 5)
  return page.evaluate(async () => {
    const title = document.querySelector('[role="dialog"] h2') as HTMLElement
    const box = title.getBoundingClientRect()
    const at = (type: string, y: number) =>
      title.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          button: 0,
          buttons: type === 'pointerup' ? 0 : 1,
          cancelable: true,
          clientX: box.left + 20,
          clientY: box.top + 5 + y,
          isPrimary: true,
          pointerId: 7,
          pointerType: 'touch',
        }),
      )
    const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
    at('pointerdown', 0)
    const start = performance.now()
    for (let step = 1; step <= 3; step++) {
      await new Promise((resolve) => setTimeout(resolve, 16))
      at('pointermove', step * 50)
    }
    const finger = 150 / (performance.now() - start)
    at('pointerup', 150)
    const content = document.querySelector('[role="dialog"]') as HTMLElement
    let exit: Animation | undefined
    for (let step = 0; step < 10 && !exit; step++) {
      await frame()
      exit = content.getAnimations()[0]
    }
    if (!exit) return { drawer: 0, finger }
    const leaving = exit
    leaving.pause()
    const topAt = (time: number) => {
      leaving.currentTime = time
      return content.getBoundingClientRect().top
    }
    return { drawer: (topAt(50) - topAt(0)) / 50, finger }
  })
}

test.describe('Drawer motion', () => {
  test('fades its backdrop a little each frame both ways, so the blur never switches on or off at once', async ({
    page,
  }) => {
    await page.goto(view('drawer-1'), { waitUntil: 'networkidle' })

    await page.getByRole('button', { name: 'Open Drawer' }).click()
    const opening = steepestStep(await framesOf(page))
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
    const closing = steepestStep(await framesOf(page))

    expect([opening, closing].map((step) => step <= 0.1)).toEqual([true, true])
  })

  test('starts leaving at once and is gone, backdrop and all, within 200ms of closing', async ({ page }) => {
    await page.goto(view('drawer-1'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open Drawer' }).click()
    await framesOf(page)

    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
    const frames = await framesOf(page)
    const third = frames[3] as { showing: number }

    expect({ gone: frames[frames.length - 1].at < 200, moved: third.showing <= 0.85 }).toEqual({
      gone: true,
      moved: true,
    })
  })

  test('leaves the screen at speed as it closes, with no strip of it left hanging at the edge', async ({ page }) => {
    await page.goto(view('drawer-1'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open Drawer' }).click()
    await framesOf(page)

    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
    const frames = await framesOf(page)
    const sliver = frames.find((frame) => frame.showing < 0.15) as { at: number }

    expect(Math.round(frames[frames.length - 1].at - sliver.at)).toBeLessThanOrEqual(50)
  })
  test('carries a flick on at the speed of the finger as it closes, rather than slowing as the finger lets go', async ({
    page,
  }) => {
    await page.goto(view('drawer-1'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open Drawer' }).click()
    await framesOf(page)
    // For half a second after opening, a drag scrolls the drawer's content rather than moving the drawer.
    await page.waitForTimeout(600)

    const { drawer, finger } = await flick(page)

    expect(drawer / finger).toBeGreaterThan(0.8)
  })
})

test.describe('Drawer examples', () => {
  test('closes the drawer from the main button of its footer', async ({ page }) => {
    const stayed: string[] = []

    for (const [example, open, done] of [
      ['drawer-1', 'Open Drawer', 'Submit'],
      ['drawer-2', 'Open Drawer', 'Submit'],
      ['drawer-8', 'bottom', 'Got it'],
      ['drawer-9', 'Open Right Drawer', 'Accept'],
      ['drawer-16', 'فتح الدرج', 'إرسال'],
    ] as const) {
      await page.goto(view(example), { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: open, exact: true }).click()
      await page.getByRole('dialog').getByRole('button', { name: done, exact: true }).click()
      await expect
        .poll(() => page.getByRole('dialog').count(), { timeout: 3_000 })
        .toBe(0)
        .catch(() => stayed.push(example))
    }

    expect(stayed).toEqual([])
  })

  test('saves the profile and closes, at every width, without reloading the page', async ({ page }) => {
    await page.goto(view('drawer-3'), { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      ;(window as Window & { kept?: boolean }).kept = true
    })

    await page.getByRole('button', { name: 'Edit Profile' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Save changes' }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect(await page.evaluate(() => (window as Window & { kept?: boolean }).kept)).toBe(true)
  })

  test('keeps the non-dismissible drawer open through Escape, a press outside and a flick, and closes it from its button', async ({
    page,
  }) => {
    await page.goto(view('drawer-4'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Show cookie notice' }).click()
    const drawer = page.getByRole('dialog')
    await framesOf(page)
    await page.waitForTimeout(600)
    const resting = await drawer.boundingBox()

    await page.keyboard.press('Escape')
    await page.mouse.click(5, 5)
    const { drawer: followed } = await flick(page)
    await page.waitForTimeout(400)
    const after = { box: await drawer.boundingBox(), followed }
    await drawer.getByRole('button', { name: 'Only essential' }).click()

    expect(after).toEqual({ box: resting, followed: 0 })
    await expect(drawer).toHaveCount(0)
  })
})
