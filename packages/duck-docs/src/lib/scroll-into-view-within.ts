/** The nearest ancestor of `el` that scrolls vertically, or `null` when only the page does. */
export function scrollParentOf(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

/**
 * Scrolls `scrollParent` so `el` sits in its middle, when `el` is not already wholly inside it. Used by the TOC and the
 * sidebar to keep the active item in view as the route or the reading position changes.
 */
export function scrollIntoViewWithin(
  el: HTMLElement,
  scrollParent: HTMLElement | null,
  behavior: ScrollBehavior = 'smooth',
): void {
  if (!scrollParent) return

  const view = scrollParent.getBoundingClientRect()
  const box = el.getBoundingClientRect()
  if (box.top >= view.top && box.bottom <= view.bottom) return

  const top = scrollParent.scrollTop + box.top - view.top - (scrollParent.clientHeight - box.height) / 2
  scrollParent.scrollTo({ behavior, top })
}
