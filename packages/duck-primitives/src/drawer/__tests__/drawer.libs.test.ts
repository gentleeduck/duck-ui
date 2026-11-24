import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  backgroundAt,
  backgroundScale,
  closingSign,
  dampen,
  exitTiming,
  isAndroid,
  isIOS,
  isMobileFirefox,
  isNoDragTarget,
  isTextField,
  isVertical,
  leftOnScreen,
  nestedAt,
  overlayShownAt,
  parseTranslate,
  release,
  resolveSide,
  setStyles,
  snapDragPosition,
  snapFadeProgress,
  snapOffsets,
  snapRelease,
  swipeIntent,
  translate,
} from '../drawer.libs'

const SCREEN = { height: 800, width: 400 }

describe('sides', () => {
  it.each([
    ['start', 'ltr', 'left'],
    ['start', 'rtl', 'right'],
    ['end', 'ltr', 'right'],
    ['end', 'rtl', 'left'],
    ['bottom', 'rtl', 'bottom'],
    ['left', 'rtl', 'left'],
  ] as const)('%s in %s is the %s edge', (direction, dir, side) => {
    expect(resolveSide(direction, dir)).toBe(side)
  })

  it('moves along y from the top and bottom, along x from the sides, and closes toward its own edge', () => {
    expect(['top', 'bottom', 'left', 'right'].map((side) => isVertical(side as 'top'))).toEqual([
      true,
      true,
      false,
      false,
    ])
    expect(['top', 'bottom', 'left', 'right'].map((side) => closingSign(side as 'top'))).toEqual([-1, 1, -1, 1])
    expect(translate('bottom', 12)).toBe('translate3d(0, 12px, 0)')
    expect(translate('left', -4)).toBe('translate3d(-4px, 0, 0)')
  })
})

describe('dampen', () => {
  it('resists harder the further a drag goes past the open edge', () => {
    const steps = [10, 50, 100, 200].map(dampen)
    const gains = steps.slice(1).map((step, index) => step - steps[index]!)

    expect(steps.every((step, index) => index === 0 || step > steps[index - 1]!)).toBe(true)
    expect(gains[2]! / 100).toBeLessThan(gains[0]! / 40)
    expect(dampen(0)).toBe(-16)
  })
})

describe('parseTranslate', () => {
  it.each([
    ['matrix(1, 0, 0, 1, 7, 120)', 'bottom', 120],
    ['matrix(1, 0, 0, 1, 7, 120)', 'right', 7],
    ['matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -30, 45, 0, 1)', 'top', 45],
    ['matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -30, 45, 0, 1)', 'left', -30],
    ['translate3d(0px, 64px, 0px)', 'bottom', 64],
    ['translate3d(-12px, 0px, 0px)', 'left', -12],
    ['none', 'bottom', null],
    ['', 'bottom', null],
    ['scale(0.98) translate3d(0px, 4px, 0px)', 'bottom', null],
  ] as const)('%s along the %s edge is %s', (transform, side, expected) => {
    expect(parseTranslate(transform, side)).toBe(expected)
  })
})

describe('snap points', () => {
  it('turns shares and pixels into the translate that shows each, from every edge', () => {
    expect(snapOffsets([0.25, '200px', 1], 'bottom', SCREEN)).toEqual([600, 600, 0])
    expect(snapOffsets([0.25, 1], 'top', SCREEN)).toEqual([-600, -0])
    expect(snapOffsets([0.5, '100px'], 'right', SCREEN)).toEqual([200, 300])
    expect(snapOffsets([0.5], 'left', SCREEN)).toEqual([-200])
  })

  it('shows the overlay from fadeFromIndex up, and always at the last point', () => {
    expect([0, 1, 2].map((index) => overlayShownAt(index, 1, 3))).toEqual([false, true, true])
    expect([0, 1, 2].map((index) => overlayShownAt(index, 5, 3))).toEqual([false, false, true])
    expect(overlayShownAt(0, undefined, 3)).toBe(true)
  })

  const offsets = snapOffsets([0.25, 0.5, 1], 'bottom', SCREEN) // 600, 400, 0

  it('fades the overlay only across the step into fadeFromIndex', () => {
    const fade = (
      activeIndex: number,
      absDistance: number,
      towardOpen: boolean,
      fadeFromIndex: number | undefined = 1,
    ) => snapFadeProgress({ absDistance, activeIndex, fadeFromIndex, offsets, towardOpen })

    expect(fade(1, 50, false)).toBe(0.25)
    expect(fade(0, 50, true)).toBe(0.75)
    expect(fade(0, 50, false)).toBe(1)
    expect(fade(1, 50, true)).toBe(0)
    expect(fade(2, 50, true)).toBe(0)
    expect(fade(2, 50, false)).toBeNull()
    expect(
      snapFadeProgress({ absDistance: 50, activeIndex: 1, fadeFromIndex: undefined, offsets, towardOpen: false }),
    ).toBeNull()
    expect(fade(-1, 50, false)).toBeNull()
    expect(fade(0, 50, false, 0)).toBeNull()
  })

  it('holds a drag at the largest point, and at the smallest while it cannot be dismissed', () => {
    expect(snapDragPosition(offsets, 1, 100, 'bottom', true)).toBe(300)
    expect(snapDragPosition(offsets, 1, 500, 'bottom', true)).toBe(0)
    expect(snapDragPosition(offsets, 1, -300, 'bottom', true)).toBe(700)
    expect(snapDragPosition(offsets, 1, -300, 'bottom', false)).toBe(600)
    expect(snapDragPosition([-600, -400, -0], 1, 100, 'top', true)).toBe(-300)
    expect(snapDragPosition([-600, -400, -0], 1, 500, 'top', true)).toBe(-0)
    expect(snapDragPosition([-600, -400, -0], 1, -300, 'top', false)).toBe(-600)
  })

  const at = (input: Partial<Parameters<typeof snapRelease>[0]>) =>
    snapRelease({
      activeIndex: 1,
      dismissible: true,
      draggedDistance: 0,
      offsets,
      sequential: false,
      side: 'bottom',
      velocity: 0,
      viewportExtent: 800,
      ...input,
    })

  it('lands a slow release on the nearest point', () => {
    expect(at({ draggedDistance: 150 })).toEqual({ index: 1, type: 'snap' })
    expect(at({ draggedDistance: 250 })).toEqual({ index: 2, type: 'snap' })
    expect(at({ draggedDistance: -150 })).toEqual({ index: 0, type: 'snap' })
  })

  it('moves a fast short release one point, and closes from the first only when it may', () => {
    expect(at({ draggedDistance: 40, velocity: 1 })).toEqual({ index: 2, type: 'snap' })
    expect(at({ activeIndex: 2, draggedDistance: 40, velocity: 1 })).toEqual({ index: 2, type: 'snap' })
    expect(at({ draggedDistance: -40, velocity: 1 })).toEqual({ index: 0, type: 'snap' })
    expect(at({ activeIndex: 0, draggedDistance: -40, velocity: 1 })).toEqual({ type: 'close' })
    expect(at({ activeIndex: 0, dismissible: false, draggedDistance: -40, velocity: 1 })).toEqual({
      index: 0,
      type: 'snap',
    })
  })

  it('jumps a very fast release to an end, unless it moves one point at a time', () => {
    expect(at({ draggedDistance: 40, velocity: 3 })).toEqual({ index: 2, type: 'snap' })
    expect(at({ draggedDistance: -40, velocity: 3 })).toEqual({ type: 'close' })
    expect(at({ dismissible: false, draggedDistance: -40, velocity: 3 })).toEqual({ index: 0, type: 'snap' })
    expect(at({ draggedDistance: 40, sequential: true, velocity: 3 })).toEqual({ index: 2, type: 'snap' })
    expect(at({ activeIndex: 2, draggedDistance: -40, sequential: true, velocity: 3 })).toEqual({
      index: 1,
      type: 'snap',
    })
  })

  it('treats a fast release that covered most of the screen as a slow one', () => {
    expect(at({ draggedDistance: -350, velocity: 1 })).toEqual({ index: 0, type: 'snap' })
  })
})

describe('release', () => {
  const base = { closeThreshold: 0.25, moved: -10, side: 'bottom' as const, swipe: 10, velocity: 0, visibleExtent: 400 }

  it('puts the drawer back after a move toward its open edge, from every edge', () => {
    expect(release({ ...base, moved: 10 })).toBe('reset')
    expect(release({ ...base, moved: -10, side: 'top' })).toBe('reset')
    expect(release({ ...base, moved: 10, side: 'right' })).toBe('reset')
  })

  it('closes on speed, or once a quarter of it has been dragged away', () => {
    expect(release({ ...base, velocity: 0.5 })).toBe('close')
    expect(release({ ...base, swipe: 100 })).toBe('close')
    expect(release({ ...base, swipe: 99 })).toBe('reset')
    expect(release({ ...base, closeThreshold: 0.5, swipe: 150 })).toBe('reset')
  })
})

describe('exitTiming', () => {
  it('leaves at the speed the finger let go at, over what is still on screen', () => {
    expect(exitTiming(300, 1.5)).toEqual({ duration: '200ms', easing: 'cubic-bezier(0.333, 0.333, 0.667, 0.667)' })
  })

  it('takes at least 150ms after a fast flick, starting as fast as the finger and easing off', () => {
    expect(exitTiming(300, 3)).toEqual({ duration: '150ms', easing: 'cubic-bezier(0.333, 0.5, 0.667, 0.833)' })
  })

  it('takes at most 200ms after a slow drag, starting as slow as the finger and speeding up', () => {
    expect(exitTiming(300, 0.5)).toEqual({ duration: '200ms', easing: 'cubic-bezier(0.333, 0.111, 0.667, 0.444)' })
    expect(exitTiming(300, 0)).toEqual({ duration: '200ms', easing: 'cubic-bezier(0.333, 0, 0.667, 0.333)' })
  })

  it('never starts faster than it can stop by the edge', () => {
    expect(exitTiming(300, 10)).toEqual({ duration: '150ms', easing: 'cubic-bezier(0.333, 0.667, 0.667, 1)' })
  })

  it('still answers once a drag has taken it off the screen', () => {
    expect(exitTiming(0, 0)).toEqual({ duration: '200ms', easing: 'cubic-bezier(0.333, 0.667, 0.667, 1)' })
    expect(exitTiming(-40, 1)).toEqual({ duration: '150ms', easing: 'cubic-bezier(0.333, 0.667, 0.667, 1)' })
  })

  it('measures what is on screen out through the edge the drawer leaves by', () => {
    const rect = { bottom: 500, left: 100, right: 300, top: 200 }
    const viewport = { height: 600, width: 400 }

    expect((['bottom', 'top', 'right', 'left'] as const).map((side) => leftOnScreen(side, rect, viewport))).toEqual([
      400, 500, 300, 300,
    ])
  })
})

describe('swipeIntent', () => {
  it('within the threshold drags only along the axis, away from the open edge', () => {
    expect(swipeIntent({ x: 0, y: 2 }, 'bottom', 10, false)).toEqual({ drag: true, latched: false })
    expect(swipeIntent({ x: 3, y: 2 }, 'bottom', 10, false)).toEqual({ drag: false, latched: false })
    expect(swipeIntent({ x: 3, y: 0 }, 'right', 10, false)).toEqual({ drag: true, latched: false })
    expect(swipeIntent({ x: 0, y: 3 }, 'right', 10, false)).toEqual({ drag: false, latched: false })
  })

  it('past the threshold or toward the open edge settles on dragging until the pointer lifts', () => {
    expect(swipeIntent({ x: 0, y: 20 }, 'bottom', 10, false)).toEqual({ drag: true, latched: true })
    expect(swipeIntent({ x: 0, y: -2 }, 'bottom', 10, false)).toEqual({ drag: true, latched: true })
    expect(swipeIntent({ x: 0, y: 2 }, 'top', 10, false)).toEqual({ drag: true, latched: true })
    expect(swipeIntent({ x: 9, y: 0 }, 'bottom', 10, true)).toEqual({ drag: true, latched: true })
  })
})

describe('scaled page and nested drawers', () => {
  it('scales the page by the gap above the drawer, and back to full size as it closes', () => {
    const base = backgroundScale(826)

    expect(base).toBeCloseTo(800 / 826)
    expect(backgroundAt(base, 0)).toEqual({ radius: 8, scale: base, shift: 1 })
    expect(backgroundAt(base, 1)).toMatchObject({ radius: 0, shift: 0 })
    expect(backgroundAt(base, 1).scale).toBeCloseTo(1)
    expect(backgroundAt(base, 2).scale).toBe(1)
  })

  it('pulls a drawer behind a nested one back by 16px, and gives it back as the nested one closes', () => {
    expect(nestedAt(400, 0)).toEqual({ scale: 384 / 400, shift: -16 })
    expect(nestedAt(400, 1).shift).toBe(0)
    expect(nestedAt(400, 1).scale).toBeCloseTo(1)
  })
})

describe('targets', () => {
  it('counts the fields the on-screen keyboard opens for', () => {
    const input = (type: string) => Object.assign(document.createElement('input'), { type })
    const editable = document.createElement('div')
    Object.defineProperty(editable, 'isContentEditable', { value: true })

    expect(['text', 'email', 'date', 'checkbox', 'range'].map((type) => isTextField(input(type)))).toEqual([
      true,
      true,
      true,
      false,
      false,
    ])
    expect(isTextField(document.createElement('textarea'))).toBe(true)
    expect(isTextField(editable)).toBe(true)
    expect(isTextField(document.createElement('div'))).toBe(false)
    expect(isTextField(null)).toBe(false)
  })

  it('never drags from a field, a slider or anything marked, nor from a non-element', () => {
    document.body.innerHTML =
      '<div id="plain"><span id="inside"></span></div><div data-drawer-no-drag><b id="marked"></b></div><div data-vaul-no-drag id="vaul"></div><select id="select"></select><div role="slider" id="slider"></div><div contenteditable="true" id="editable"></div>'
    const byId = (id: string) => document.getElementById(id)

    expect(['plain', 'inside'].map((id) => isNoDragTarget(byId(id)))).toEqual([false, false])
    expect(['marked', 'vaul', 'select', 'slider', 'editable'].map((id) => isNoDragTarget(byId(id)))).toEqual([
      true,
      true,
      true,
      true,
      true,
    ])
    expect(isNoDragTarget(window)).toBe(false)
    expect(isNoDragTarget(null)).toBe(false)
  })
})

describe('platforms', () => {
  afterEach(() => vi.unstubAllGlobals())

  const as = (userAgent: string, maxTouchPoints = 0) => vi.stubGlobal('navigator', { maxTouchPoints, userAgent })

  it('finds iOS by its user agent, and an iPad by a Mac with touch points (vaul #638)', () => {
    as('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')
    expect(isIOS()).toBe(true)
    as('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)
    expect(isIOS()).toBe(true)
    as('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
    expect(isIOS()).toBe(false)
  })

  it('finds Android and mobile Firefox', () => {
    as('Mozilla/5.0 (Linux; Android 14) Firefox/120.0 Mobile')
    expect([isAndroid(), isMobileFirefox()]).toEqual([true, true])
    as('Mozilla/5.0 (iPhone) FxiOS/120.0')
    expect(isMobileFirefox()).toBe(true)
    as('Mozilla/5.0 (Windows NT 10.0) Firefox/120.0')
    expect([isAndroid(), isMobileFirefox()]).toEqual([false, false])
  })

  it('reads no user agent where there is no navigator', () => {
    vi.stubGlobal('navigator', undefined)
    expect([isIOS(), isAndroid(), isMobileFirefox()]).toEqual([false, false, false])
  })
})

describe('setStyles', () => {
  it('writes properties by their CSS names, custom ones too, and skips a missing element', () => {
    const element = document.createElement('div')
    setStyles(element, { '--snap': '4px', 'border-radius': '8px', transform: 'none' })

    expect([element.style.borderRadius, element.style.transform, element.style.getPropertyValue('--snap')]).toEqual([
      '8px',
      'none',
      '4px',
    ])
    expect(() => setStyles(null, { transform: 'none' })).not.toThrow()
  })
})
