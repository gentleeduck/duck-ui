import type * as React from 'react'
import type { IPoint, Polygon } from '../libs/shared-utils'
import { isPointInPolygon } from '../libs/shared-utils'

export type { IDirection } from '../direction'
export type { IPoint, Polygon } from '../libs/shared-utils'
export { focusFirst, isPointInPolygon, wrapArray } from '../libs/shared-utils'

export type CheckedState = boolean | 'indeterminate'
export type Side = 'top' | 'right' | 'bottom' | 'left'
export type GraceIntent = { area: Polygon; side: Side }
export const SIDES: Side[] = ['top', 'right', 'bottom', 'left']

export const SELECTION_KEYS = ['Enter', ' ']
export const FIRST_KEYS = ['ArrowDown', 'PageUp', 'Home']
export const LAST_KEYS = ['ArrowUp', 'PageDown', 'End']
export const FIRST_LAST_KEYS = [...FIRST_KEYS, ...LAST_KEYS]
export const SUB_OPEN_KEYS: Record<'ltr' | 'rtl', string[]> = {
  ltr: [...SELECTION_KEYS, 'ArrowRight'],
  rtl: [...SELECTION_KEYS, 'ArrowLeft'],
}
export const SUB_CLOSE_KEYS: Record<'ltr' | 'rtl', string[]> = {
  ltr: ['ArrowLeft'],
  rtl: ['ArrowRight'],
}

export function getOpenState(open: boolean) {
  return open ? 'open' : 'closed'
}

export function isIndeterminate(checked?: CheckedState): checked is 'indeterminate' {
  return checked === 'indeterminate'
}

export function getCheckedState(checked: CheckedState) {
  return isIndeterminate(checked) ? 'indeterminate' : checked ? 'checked' : 'unchecked'
}

export function isPointerInGraceArea(event: React.PointerEvent, area: Polygon) {
  const cursorPos = { x: event.clientX, y: event.clientY }
  return isPointInPolygon(cursorPos, area)
}

/** The pointer, pulled 5px back from the sub menu, then the sub menu's corners, its near edge first and last. */
export function getGraceArea(pointer: IPoint, { top, right, bottom, left }: DOMRect, side: Side): Polygon {
  switch (side) {
    case 'right':
      return [
        { x: pointer.x - 5, y: pointer.y },
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
        { x: left, y: bottom },
      ]
    case 'left':
      return [
        { x: pointer.x + 5, y: pointer.y },
        { x: right, y: top },
        { x: left, y: top },
        { x: left, y: bottom },
        { x: right, y: bottom },
      ]
    case 'bottom':
      return [
        { x: pointer.x, y: pointer.y - 5 },
        { x: left, y: top },
        { x: left, y: bottom },
        { x: right, y: bottom },
        { x: right, y: top },
      ]
    case 'top':
      return [
        { x: pointer.x, y: pointer.y + 5 },
        { x: left, y: bottom },
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
      ]
  }
}

export function getAxis(side: Side) {
  return side === 'left' || side === 'right' ? 'x' : 'y'
}

/** The side a move from one point to another heads toward along an axis, or undefined when it holds still on it. */
export function getHeading(from: IPoint, to: IPoint, axis: 'x' | 'y'): Side | undefined {
  if (to[axis] === from[axis]) return undefined
  if (axis === 'x') return to.x > from.x ? 'right' : 'left'
  return to.y > from.y ? 'bottom' : 'top'
}

/** A field typed into, whose letters and arrow keys are its own rather than the menu's. */
export function isTextEntry(target: EventTarget | null) {
  const element = target as HTMLElement | null
  return !!element && (element.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName))
}

export function whenMouse<E>(handler: React.PointerEventHandler<E>): React.PointerEventHandler<E> {
  return (event) => (event.pointerType === 'mouse' ? handler(event) : undefined)
}
