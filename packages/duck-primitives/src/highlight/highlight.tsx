import * as React from 'react'
import { useComposedRefs } from '../libs/compose-ref'
import { Primitive } from '../primitive-elements'
import type { IHighlight } from './highlight.types'

const HIGHLIGHT_NAME = 'Highlight'

// Items it passes over rather than lands on.
const SKIPPED = ':disabled, [aria-disabled="true"], [data-disabled], [data-hidden], [hidden]'

const PLACED: React.CSSProperties = { position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }

// A submenu can render inside its menu, so the menu hears its pointer and focus events; each list keeps to its own items.
const LISTS = new WeakSet<Element>()

// A list can hold two, as a toggle group's hover and its selection; each moving is no change to the other's list.
const HIGHLIGHTS = new WeakSet<Node>()

/**
 * One element under a list's items that moves to the item the pointer is over or the keyboard is on. It writes its
 * own position and size, so a transition on them in CSS makes it slide; `data-visible` says it is on an item, and
 * `data-instant` that it moves without sliding: it has just appeared on an item, or the item it was on has gone and it
 * has shrunk to nothing where the list starts. `data-variant` is the item's own, so a destructive item can colour it,
 * and `--gentleduck-highlight-radius` its corners, for items shaped by where they sit, as a joined group's are.
 * Given `active`, it sits on the item the list marks as active instead, as a list whose focus stays in its input does.
 */
const Highlight = React.forwardRef<HTMLElement, IHighlight.IProps>((props, forwardedRef) => {
  const { items, active, pointer = true, hold = true, style, ...highlightProps } = props
  // biome-ignore lint/style/noNonNullAssertion: rendered, so its effect runs with the ref set and a parent around it
  const ref = React.useRef<HTMLElement>(null!)
  const composedRefs = useComposedRefs<HTMLElement>(forwardedRef, ref)

  React.useEffect(() => {
    const highlight = ref.current
    // biome-ignore lint/style/noNonNullAssertion: as above
    const list = highlight.parentElement!
    const itemOf = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>(items) : null)
    const owns = (node: Element) => {
      for (let parent = node.parentElement; parent; parent = parent.parentElement)
        if (parent === list || LISTS.has(parent)) return parent === list
      return false
    }
    const takes = (item: HTMLElement | null): item is HTMLElement =>
      item !== null && owns(item) && !item.matches(SKIPPED)
    // An item that has opened something, as a sub-trigger its submenu, keeps it while that is open: the list keeps
    // focus there as the pointer crosses other items on the way in, and while focus is inside.
    const opener = () =>
      hold ? [...list.querySelectorAll<HTMLElement>(`:is(${items})[aria-expanded="true"]`)].find(takes) : undefined
    LISTS.add(list)
    HIGHLIGHTS.add(highlight)
    let hiding = 0
    let pointerInside = false
    let hovered: HTMLElement | null = null
    let current: HTMLElement | null = null

    // offset* rather than getBoundingClientRect, which a popover zooming in or a page sliding in would throw off.
    const place = (item: HTMLElement) => {
      cancelAnimationFrame(hiding)
      // From where `top: 0; left: 0` rests, which in a right-to-left list sits past a scrollbar on its left.
      let x = -highlight.offsetLeft
      let y = -highlight.offsetTop
      // An HTML element's offset parent is an HTML element, or null at the top.
      for (let node: HTMLElement | null = item; node && node !== highlight.offsetParent; ) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      current = item
      const variant = item.getAttribute('data-variant')
      if (variant === null) highlight.removeAttribute('data-variant')
      else highlight.setAttribute('data-variant', variant)
      highlight.toggleAttribute('data-instant', !highlight.hasAttribute('data-visible'))
      highlight.toggleAttribute('data-visible', true)
      highlight.style.transform = `translate(${x}px, ${y}px)`
      highlight.style.width = `${item.offsetWidth}px`
      highlight.style.height = `${item.offsetHeight}px`
      highlight.style.setProperty('--gentleduck-highlight-radius', getComputedStyle(item).borderRadius)
    }
    // A frame later, so the next item can take it over when the pointer crosses a gap or a list focuses itself
    // between two of its items, and it slides there rather than fading out and in.
    const hide = () => {
      cancelAnimationFrame(hiding)
      hiding = requestAnimationFrame(() => {
        highlight.removeAttribute('data-visible')
        // Left at an item a filter took away, its box hangs past the list and gives an empty one a scrollbar.
        if (current?.isConnected && current.offsetParent !== null) return
        highlight.toggleAttribute('data-instant', true)
        highlight.style.transform = ''
        highlight.style.width = ''
        highlight.style.height = ''
      })
    }

    if (active !== undefined) {
      // A font loading or a hidden list being shown resizes the items with no mutation, and a list shown at rest, as a
      // tab list, would keep the box it measured before.
      const resizes = new ResizeObserver(() => follow())
      let watched: HTMLElement | null = null
      const follow = () => {
        const item = [...list.querySelectorAll<HTMLElement>(`:is(${items}):is(${active})`)].find(owns) ?? null
        if (item !== watched) {
          if (watched) resizes.unobserve(watched)
          if (item) resizes.observe(item)
          watched = item
        }
        if (takes(item)) place(item)
        else hide()
      }
      // Its own moves are mutations too, and answering them would never end.
      const observer = new MutationObserver((records) => {
        if (records.some((record) => !HIGHLIGHTS.has(record.target))) follow()
      })
      observer.observe(list, { attributes: true, childList: true, subtree: true })
      resizes.observe(list)
      follow()
      return () => {
        cancelAnimationFrame(hiding)
        observer.disconnect()
        resizes.disconnect()
        LISTS.delete(list)
      }
    }

    const nested = (node: Element) => {
      for (let at: Element | null = node; at && at !== list; at = at.parentElement) if (LISTS.has(at)) return true
      return false
    }
    const onPointerOver = (event: PointerEvent) => {
      const item = itemOf(event.target)
      if (item && owns(item)) {
        hovered = item
        const held = opener()
        if (held && held !== item) return
        if (takes(item)) place(item)
        else hide()
        return
      }
      // A list nested in this one draws its own, so this one lets go there, unless one of its items opened that list.
      if (!(event.target instanceof Element) || !nested(event.target)) return
      hovered = null
      const held = opener()
      if (held) place(held)
      else hide()
    }
    const onPointerEnter = () => {
      pointerInside = true
    }
    // Back to the item the keyboard is on, if any, when the pointer leaves.
    const onPointerLeave = () => {
      pointerInside = false
      const focused = itemOf(document.activeElement)
      const held = takes(focused) ? focused : opener()
      if (held) place(held)
      else hide()
    }
    const onFocusIn = (event: FocusEvent) => {
      const item = itemOf(event.target)
      if (takes(item)) place(item)
    }
    const onFocusOut = (event: FocusEvent) => {
      if (pointerInside || takes(itemOf(event.relatedTarget))) return
      const held = opener()
      if (held) place(held)
      else hide()
    }
    // An item opening or closing what it opens moves it too: a menubar opens the menu of the trigger the pointer moved
    // to, and a menu closed from outside lets go of its trigger.
    const onExpand = () => {
      const focused = itemOf(document.activeElement)
      const next = opener() ?? (pointerInside && takes(hovered) ? hovered : takes(focused) ? focused : null)
      if (next) place(next)
      else hide()
    }
    const expansions = new MutationObserver(onExpand)
    expansions.observe(list, { attributeFilter: ['aria-expanded'], subtree: true })
    const opened = opener()
    if (opened) place(opened)

    if (pointer) {
      list.addEventListener('pointerover', onPointerOver)
      list.addEventListener('pointerenter', onPointerEnter)
      list.addEventListener('pointerleave', onPointerLeave)
    }
    list.addEventListener('focusin', onFocusIn)
    list.addEventListener('focusout', onFocusOut)
    return () => {
      cancelAnimationFrame(hiding)
      expansions.disconnect()
      LISTS.delete(list)
      list.removeEventListener('pointerover', onPointerOver)
      list.removeEventListener('pointerenter', onPointerEnter)
      list.removeEventListener('pointerleave', onPointerLeave)
      list.removeEventListener('focusin', onFocusIn)
      list.removeEventListener('focusout', onFocusOut)
    }
  }, [items, active, pointer, hold])

  return (
    <Primitive.div
      aria-hidden="true"
      data-slot="highlight"
      {...highlightProps}
      ref={composedRefs}
      style={{ ...PLACED, ...style }}
    />
  )
})

Highlight.displayName = HIGHLIGHT_NAME

export { Highlight }
