import type * as React from 'react'

// Room left past a control's edge, so its focus ring shows whole.
const ROOM = 8

const scrolls = (style: CSSStyleDeclaration) => /auto|scroll/.test(style.overflowX + style.overflowY)

const shift = (start: number, end: number, from: number, to: number) =>
  start < from ? start - from : end > to ? Math.min(end - to, start - from) : 0

/**
 * Browsers leave a focused control that is half in view where it is. This scrolls it fully in, inside every box that
 * scrolls between it and the element the handler is on, innermost first.
 */
export function revealFocused(event: React.FocusEvent<HTMLElement>) {
  const control = event.target
  // React bubbles focus out of a portal, so an open menu or popover reports here though it renders elsewhere.
  if (!event.currentTarget.contains(control)) return
  for (let box: HTMLElement | null = control.parentElement; box; box = box.parentElement) {
    if (scrolls(getComputedStyle(box))) {
      const view = box.getBoundingClientRect()
      const left = view.left + box.clientLeft + ROOM
      const top = view.top + box.clientTop + ROOM
      const edge = control.getBoundingClientRect()
      box.scrollBy({
        behavior: 'instant',
        left: shift(edge.left, edge.right, left, left + box.clientWidth - 2 * ROOM),
        top: shift(edge.top, edge.bottom, top, top + box.clientHeight - 2 * ROOM),
      })
    }
    if (box === event.currentTarget) return
  }
}
