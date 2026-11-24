// Ported from vaul (MIT, see ./LICENSE), src/helpers.ts, src/use-snap-points.ts and the release logic of src/index.tsx,
// as pure functions so the physics is tested without a browser.
import type { IDirection } from '../direction'
import {
  BORDER_RADIUS,
  LET_GO_EXIT_MS,
  NESTED_DISPLACEMENT,
  NO_DRAG_SELECTOR,
  SNAP_JUMP_VELOCITY,
  SNAP_STEP_LIMIT,
  VELOCITY_THRESHOLD,
  WINDOW_TOP_OFFSET,
} from './drawer.constants'
import type { IDrawer } from './drawer.types'

export const isVertical = (side: IDrawer.Side) => side === 'top' || side === 'bottom'

export function resolveSide(direction: IDrawer.Direction, dir: IDirection.Kind): IDrawer.Side {
  if (direction === 'start') return dir === 'rtl' ? 'right' : 'left'
  if (direction === 'end') return dir === 'rtl' ? 'left' : 'right'
  return direction
}

/** 1 where closing moves the drawer toward larger coordinates, as from the bottom or right edge, -1 otherwise. */
export const closingSign = (side: IDrawer.Side) => (side === 'bottom' || side === 'right' ? 1 : -1)

export const translate = (side: IDrawer.Side, px: number) =>
  isVertical(side) ? `translate3d(0, ${px}px, 0)` : `translate3d(${px}px, 0, 0)`

/** A drag past the open edge stretches less and less, so the drawer resists rather than follows. */
export const dampen = (distance: number) => 8 * (Math.log(distance + 1) - 2)

/** How far a transform moves the drawer along its axis, or null with none. jsdom computes nothing, so a raw
 * `translate3d` is read as written. */
export function parseTranslate(transform: string, side: IDrawer.Side): number | null {
  const vertical = isVertical(side)
  const [, matrix3d] = transform.match(/^matrix3d\((.+)\)$/) ?? []
  if (matrix3d) return Number(matrix3d.split(',')[vertical ? 13 : 12])
  const [, matrix] = transform.match(/^matrix\((.+)\)$/) ?? []
  if (matrix) return Number(matrix.split(',')[vertical ? 5 : 4])
  const [, x = '', y = ''] = transform.match(/^translate3d\(([^,]+),([^,]+),/) ?? []
  return x ? Number.parseFloat(vertical ? y : x) : null
}

/** Each snap point as the translate that shows it, measured inward from the drawer's own edge. */
export function snapOffsets(
  snapPoints: readonly IDrawer.SnapPoint[],
  side: IDrawer.Side,
  size: { width: number; height: number },
): number[] {
  const extent = isVertical(side) ? size.height : size.width
  return snapPoints.map((point) => {
    const shown = typeof point === 'string' ? Number.parseInt(point, 10) : point * extent
    return closingSign(side) * (extent - shown)
  })
}

/** Whether the overlay shows at a snap point: at the last one, and from `fadeFromIndex` up. */
export const overlayShownAt = (index: number, fadeFromIndex: number | undefined, count: number) =>
  index === count - 1 || fadeFromIndex === undefined || index >= fadeFromIndex

export interface ISnapFadeInput {
  offsets: readonly number[]
  activeIndex: number
  fadeFromIndex: number | undefined
  absDistance: number
  towardOpen: boolean
}

/** How far a drag from a snap point has faded the overlay, from 0 (shown) to 1 (gone), or null where it does not
 * fade it. Only a drag across the step into `fadeFromIndex` fades. */
export function snapFadeProgress({
  offsets,
  activeIndex,
  fadeFromIndex,
  absDistance,
  towardOpen,
}: ISnapFadeInput): number | null {
  if (fadeFromIndex === undefined || activeIndex < 0) return null
  const belowFade = activeIndex === fadeFromIndex - 1
  if (activeIndex >= fadeFromIndex && towardOpen) return 0
  if (belowFade && !towardOpen) return 1
  // At the first snap point there is no step below to fade across, so the fade follows the whole drawer instead.
  if (!belowFade && (activeIndex !== fadeFromIndex || activeIndex === 0)) return null
  // Both ends of the step exist: the Root holds fadeFromIndex inside the snap points.
  const span = belowFade
    ? offsets[activeIndex + 1]! - offsets[activeIndex]!
    : offsets[activeIndex]! - offsets[activeIndex - 1]!
  // Past the next snap point the overlay is already all the way in or out.
  const progress = Math.min(absDistance / Math.abs(span), 1)
  return belowFade ? 1 - progress : progress
}

/** The translate a drag from a snap point reaches, held at the largest snap point and, while it cannot be
 * dismissed, at the smallest. */
export function snapDragPosition(
  offsets: readonly number[],
  activeIndex: number,
  draggedDistance: number,
  side: IDrawer.Side,
  dismissible: boolean,
): number {
  const sign = closingSign(side)
  const position = offsets[activeIndex]! - sign * draggedDistance
  const largest = offsets[offsets.length - 1]!
  const smallest = offsets[0]!
  if (sign * (position - largest) < 0) return largest
  if (!dismissible && sign * (position - smallest) > 0) return smallest
  return position
}

export type SnapRelease = { type: 'close' } | { type: 'snap'; index: number }

export interface ISnapReleaseInput {
  offsets: readonly number[]
  activeIndex: number
  /** Toward opening is positive. */
  draggedDistance: number
  velocity: number
  dismissible: boolean
  sequential: boolean
  /** The screen's size along the drawer's axis. */
  viewportExtent: number
  side: IDrawer.Side
}

// vaul closed a dismissible drawer from its first snap point and then also snapped it to the point before the first,
// which does not exist; a drawer that could not be dismissed snapped there too and stuck.
export function snapRelease({
  offsets,
  activeIndex,
  draggedDistance,
  velocity,
  dismissible,
  sequential,
  viewportExtent,
  side,
}: ISnapReleaseInput): SnapRelease {
  const last = offsets.length - 1
  const towardOpen = draggedDistance > 0
  const toFirst: SnapRelease = dismissible ? { type: 'close' } : { type: 'snap', index: 0 }

  if (!sequential && velocity > SNAP_JUMP_VELOCITY) return towardOpen ? { type: 'snap', index: last } : toFirst

  if (velocity > VELOCITY_THRESHOLD && Math.abs(draggedDistance) < viewportExtent * SNAP_STEP_LIMIT) {
    if (towardOpen) return { type: 'snap', index: Math.min(activeIndex + 1, last) }
    return activeIndex === 0 ? toFirst : { type: 'snap', index: activeIndex - 1 }
  }

  const position = offsets[activeIndex]! - closingSign(side) * draggedDistance
  const distances = offsets.map((offset) => Math.abs(offset - position))
  return { type: 'snap', index: distances.indexOf(Math.min(...distances)) }
}

export interface IReleaseInput {
  side: IDrawer.Side
  /** Where the pointer started less where it ended, along the drawer's axis. */
  moved: number
  velocity: number
  /** The drawer's translate when released. */
  swipe: number
  /** How much of the drawer is on screen along its axis. */
  visibleExtent: number
  closeThreshold: number
}

/** Whether a release closes a drawer with no snap points, or puts it back. */
export function release({ side, moved, velocity, swipe, visibleExtent, closeThreshold }: IReleaseInput) {
  if (closingSign(side) * moved > 0) return 'reset'
  if (velocity > VELOCITY_THRESHOLD) return 'close'
  return Math.abs(swipe) >= visibleExtent * closeThreshold ? 'close' : 'reset'
}

/** How far a drawer at `rect` is from having left the screen through the edge it closes toward. */
export function leftOnScreen(
  side: IDrawer.Side,
  rect: { bottom: number; left: number; right: number; top: number },
  viewport: { height: number; width: number },
) {
  if (side === 'bottom') return viewport.height - rect.top
  if (side === 'top') return rect.bottom
  if (side === 'right') return viewport.width - rect.left
  return rect.right
}

/** How a drawer let go of to close leaves, given how much of it is still on screen and the finger's speed in px per ms.
 * Its path is `s*t + (1 - s)*t^2`, which sets off at `s` times its average speed and never overshoots: `s` is set so
 * it sets off as fast as the finger, up to twice its average, where it would stop at the edge. */
export function exitTiming(remaining: number, velocity: number) {
  const duration =
    velocity > 0 ? Math.min(Math.max(remaining / velocity, LET_GO_EXIT_MS.min), LET_GO_EXIT_MS.max) : LET_GO_EXIT_MS.max
  const start = remaining > 0 ? Math.min((velocity * duration) / remaining, 2) : 2
  const at = (value: number) => Number(value.toFixed(3))
  return { duration: `${duration}ms`, easing: `cubic-bezier(0.333, ${at(start / 3)}, 0.667, ${at((start + 1) / 3)})` }
}

/** Whether a pointer that has moved by `delta` drags the drawer, and whether that is now settled. Within the
 * threshold only a move along the drawer's axis, away from its open edge, counts; past it, or toward the open edge,
 * every move does until the pointer lifts. */
export function swipeIntent(
  delta: { x: number; y: number },
  side: IDrawer.Side,
  threshold: number,
  latched: boolean,
): { drag: boolean; latched: boolean } {
  if (latched) return { drag: true, latched }
  const dx = Math.abs(delta.x)
  const dy = Math.abs(delta.y)
  const along = isVertical(side) ? delta.y : delta.x
  const alongSize = isVertical(side) ? dy : dx
  if (along * closingSign(side) >= 0 && alongSize <= threshold) {
    return { drag: isVertical(side) ? dx <= dy : dx > dy, latched: false }
  }
  return { drag: true, latched: true }
}

/** The page's scale while a drawer covers it: its size less the gap left above the drawer. */
export const backgroundScale = (extent: number) => (extent - WINDOW_TOP_OFFSET) / extent

/** The scaled page part way back to full size, with `progress` 0 open and 1 closed. */
export function backgroundAt(base: number, progress: number) {
  return {
    radius: BORDER_RADIUS - progress * BORDER_RADIUS,
    scale: Math.min(base + progress * (1 - base), 1),
    shift: 1 - progress,
  }
}

/** A drawer behind an open nested one, scaled back by `NESTED_DISPLACEMENT`; `progress` 1 has it back in full. */
export function nestedAt(width: number, progress: number) {
  const base = (width - NESTED_DISPLACEMENT) / width
  return { scale: base + progress * (1 - base), shift: -NESTED_DISPLACEMENT + progress * NESTED_DISPLACEMENT }
}

const TEXT_INPUT_TYPES = new Set([
  'email',
  'number',
  'password',
  'search',
  'tel',
  'text',
  'url',
  'date',
  'datetime-local',
  'month',
  'time',
  'week',
])

/** A field the on-screen keyboard opens for. */
export function isTextField(element: Element | null): boolean {
  if (element instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(element.type)
  return (
    element instanceof HTMLTextAreaElement || (element instanceof HTMLElement && element.isContentEditable === true)
  )
}

/** A press here keeps its own meaning, so it never drags the drawer: a field, a slider, or anything marked. */
export const isNoDragTarget = (target: EventTarget | null) =>
  target instanceof Element && target.closest(NO_DRAG_SELECTOR) !== null

const userAgent = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent)

// iPadOS reports a Mac, and only its touch points give it away; vaul read `navigator.platform`, which lies too.
export function isIOS() {
  const agent = userAgent()
  return /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)
}

export const isAndroid = () => /Android/.test(userAgent())

export const isMobileFirefox = () =>
  /FxiOS/.test(userAgent()) || (/Firefox/.test(userAgent()) && /Mobile/.test(userAgent()))

/** Writes inline styles by their CSS names, `border-radius` rather than `borderRadius`. */
export function setStyles(element: HTMLElement | null | undefined, styles: Record<string, string>) {
  if (!element) return
  for (const [property, value] of Object.entries(styles)) element.style.setProperty(property, value)
}
