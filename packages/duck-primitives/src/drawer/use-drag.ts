// Ported from vaul (MIT, see ./LICENSE), onPress, shouldDrag, onDrag, onRelease and resetDrawer of src/index.tsx and
// the pointer handlers of its Content, with vaul PRs #293 (a press on a no-drag element starts nothing), #629
// (`onDrag` hears every move) and #654 (scroll above the drawer itself does not hold it).
import * as React from 'react'
import { DRAWER_TRANSITION, OPEN_SCROLL_GRACE_MS, OVERLAY_TRANSITION, SWIPE_START_THRESHOLD } from './drawer.constants'
import {
  closingSign,
  dampen,
  exitTiming,
  isIOS,
  isNoDragTarget,
  isVertical,
  leftOnScreen,
  parseTranslate,
  release,
  setStyles,
  snapDragPosition,
  snapFadeProgress,
  snapRelease,
  swipeIntent,
  translate,
} from './drawer.libs'
import type { IDrawer } from './drawer.types'

type DragEvent = React.PointerEvent<HTMLDivElement>

interface IDragOptions {
  open: boolean
  side: IDrawer.Side
  dismissible: boolean
  closeThreshold: number
  scrollLockTimeout: number
  sequential: boolean
  fadeFromIndex: number | undefined
  contentRef: React.RefObject<HTMLDivElement | null>
  overlayRef: React.RefObject<HTMLDivElement | null>
  openTimeRef: React.RefObject<number | null>
  snap: {
    hasSnapPoints: boolean
    activeIndex: number
    offsets: readonly number[]
    overlayShown: boolean
    snapTo(index: number): void
  }
  background: { follow(progress: number): void; settle(): void }
  onDrag?: IDrawer.IProps['onDrag']
  onRelease?: IDrawer.IProps['onRelease']
  close(): void
}

const axis = (side: IDrawer.Side, event: DragEvent) => (isVertical(side) ? event.pageY : event.pageX)

const swipeOf = (content: HTMLElement, side: IDrawer.Side) =>
  parseTranslate(window.getComputedStyle(content).transform, side)

interface IPress {
  x: number
  y: number
  content: HTMLDivElement
  /** The drawer's size along its axis when pressed. */
  extent: number
}

export function useDrag(options: IDragOptions) {
  const optionsRef = React.useRef(options)
  optionsRef.current = options
  const [dragging, setDragging] = React.useState(false)
  const pressRef = React.useRef<IPress | null>(null)
  const latchedRef = React.useRef(false)
  const allowedRef = React.useRef(false)
  const startRef = React.useRef(0)
  const startTimeRef = React.useRef(0)
  /** The translate the drag last wrote, which a release decides from. */
  const swipeRef = React.useRef(0)
  const lastPreventedRef = React.useRef<number | null>(null)
  const lastEventRef = React.useRef<DragEvent | null>(null)

  // vaul's shouldDrag: whether a move that has not yet dragged may start to, given what is scrolled and selected.
  const canDrag = React.useCallback((target: EventTarget, towardOpen: boolean, content: HTMLDivElement) => {
    const { side, openTimeRef, scrollLockTimeout } = optionsRef.current
    const now = Date.now()
    if (isNoDragTarget(target)) return false
    if (!isVertical(side)) return true
    if (openTimeRef.current !== null && now - openTimeRef.current < OPEN_SCROLL_GRACE_MS) return false
    const swipe = swipeOf(content, side)
    if (swipe !== null && closingSign(side) * swipe > 0) return true
    if (window.getSelection()?.toString()) return false
    const recentlyScrolled = lastPreventedRef.current !== null && now - lastPreventedRef.current < scrollLockTimeout
    if ((recentlyScrolled && swipe === 0) || towardOpen) {
      lastPreventedRef.current = now
      return false
    }
    // Up to the drawer and no further: a page scrolled behind a drawer that is not fixed must not hold it.
    for (let element = target as Element | null; element; element = element.parentElement) {
      if (element.scrollHeight > element.clientHeight && element.scrollTop !== 0) {
        lastPreventedRef.current = now
        return false
      }
      if (element === content) break
    }
    return true
  }, [])

  const end = React.useCallback(() => {
    pressRef.current = null
    latchedRef.current = false
    const allowed = allowedRef.current
    allowedRef.current = false
    setDragging(false)
    return allowed
  }, [])

  const onPress = React.useCallback((event: DragEvent) => {
    const { dismissible, snap, contentRef, side } = optionsRef.current
    const content = contentRef.current
    if (!dismissible && !snap.hasSnapPoints) return
    if (!content?.contains(event.target as Node) || isNoDragTarget(event.target)) return
    const rect = content.getBoundingClientRect()
    pressRef.current = { content, extent: isVertical(side) ? rect.height : rect.width, x: event.pageX, y: event.pageY }
    latchedRef.current = false
    lastEventRef.current = null
    startRef.current = axis(side, event)
    startTimeRef.current = Date.now()
    // iOS sends no pointerup once a touch has scrolled, so the touch's end is what lets the drag go.
    if (isIOS()) window.addEventListener('touchend', () => (allowedRef.current = false), { once: true })
    ;(event.target as Element).setPointerCapture?.(event.pointerId)
  }, [])

  const move = React.useCallback(
    (event: DragEvent, { content, extent }: IPress) => {
      const { side, dismissible, snap, fadeFromIndex, overlayRef, background } = optionsRef.current
      const sign = closingSign(side)
      const draggedDistance = (startRef.current - axis(side, event)) * sign
      const towardOpen = draggedDistance > 0
      // A snap point that is not one of them places nothing, so there is nowhere to drag from.
      if (snap.hasSnapPoints && snap.activeIndex < 0) return
      if (snap.hasSnapPoints && !dismissible && !towardOpen && snap.activeIndex === 0) return
      const absDistance = Math.abs(draggedDistance)
      const fade = snap.hasSnapPoints
        ? snapFadeProgress({
            absDistance,
            activeIndex: snap.activeIndex,
            fadeFromIndex,
            offsets: snap.offsets,
            towardOpen,
          })
        : null
      const progress = fade ?? absDistance / extent

      if (!allowedRef.current && !canDrag(event.target, towardOpen, content)) return
      if (!allowedRef.current) setDragging(true)
      allowedRef.current = true
      setStyles(content, { transition: 'none' })
      setStyles(overlayRef.current, { transition: 'none' })
      optionsRef.current.onDrag?.(event, progress)

      if (snap.hasSnapPoints) {
        swipeRef.current = snapDragPosition(snap.offsets, snap.activeIndex, draggedDistance, side, dismissible)
      } else if (towardOpen) {
        swipeRef.current = Math.min(-dampen(draggedDistance), 0) * sign
        setStyles(content, { transform: translate(side, swipeRef.current) })
        return
      } else {
        swipeRef.current = absDistance * sign
      }
      setStyles(content, { transform: translate(side, swipeRef.current) })

      const fadesHere =
        !snap.hasSnapPoints ||
        snap.activeIndex === fadeFromIndex ||
        (fadeFromIndex !== undefined && snap.activeIndex === fadeFromIndex - 1)
      if (fadesHere) setStyles(overlayRef.current, { opacity: `${1 - progress}` })
      background.follow(progress)
    },
    [canDrag],
  )

  const onDrag = React.useCallback(
    (event: DragEvent) => {
      lastEventRef.current = event
      const press = pressRef.current
      if (!press) return
      const threshold = event.pointerType === 'touch' ? SWIPE_START_THRESHOLD.touch : SWIPE_START_THRESHOLD.mouse
      const intent = swipeIntent(
        { x: event.pageX - press.x, y: event.pageY - press.y },
        optionsRef.current.side,
        threshold,
        latchedRef.current,
      )
      latchedRef.current = intent.latched
      if (intent.drag) move(event, press)
    },
    [move],
  )

  const onRelease = React.useCallback(
    (event: DragEvent) => {
      const press = pressRef.current
      if (!press || !end()) return
      const { side, snap, dismissible, sequential, closeThreshold, close, overlayRef, background } = optionsRef.current
      const moved = startRef.current - axis(side, event)
      const velocity = Math.abs(moved) / Math.max(Date.now() - startTimeRef.current, 1)
      const vertical = isVertical(side)
      // It leaves at the speed the finger let go at. A close its owner does not take, as with `open` and no
      // `onOpenChange`, leaves the drawer open where the drag let go, so once the owner has had its render it goes back
      // to where it rests.
      const closeOrReturn = (back: () => void) => {
        const viewport = { height: window.innerHeight, width: window.innerWidth }
        const { duration, easing } = exitTiming(
          leftOnScreen(side, press.content.getBoundingClientRect(), viewport),
          velocity,
        )
        setStyles(press.content, { 'animation-duration': duration, 'animation-timing-function': easing })
        setStyles(overlayRef.current, { 'animation-duration': duration })
        close()
        window.setTimeout(() => {
          if (!optionsRef.current.open) return
          setStyles(press.content, { 'animation-duration': '', 'animation-timing-function': '' })
          setStyles(overlayRef.current, { 'animation-duration': '' })
          back()
          background.settle()
        })
      }

      if (snap.hasSnapPoints) {
        const outcome = snapRelease({
          activeIndex: snap.activeIndex,
          dismissible,
          draggedDistance: moved * closingSign(side),
          offsets: snap.offsets,
          sequential,
          side,
          velocity,
          viewportExtent: vertical ? window.innerHeight : window.innerWidth,
        })
        if (outcome.type === 'close') closeOrReturn(() => snap.snapTo(snap.activeIndex))
        else snap.snapTo(outcome.index)
        optionsRef.current.onRelease?.(event, outcome.type !== 'close')
        return
      }

      const rect = press.content.getBoundingClientRect()
      const visibleExtent = vertical
        ? Math.min(rect.height, window.innerHeight)
        : Math.min(rect.width, window.innerWidth)
      const swipe = swipeRef.current
      const outcome = release({ closeThreshold, moved, side, swipe, velocity, visibleExtent })
      const springBack = () => {
        setStyles(press.content, { transform: translate(side, 0), transition: DRAWER_TRANSITION })
        setStyles(overlayRef.current, { opacity: '1', transition: OVERLAY_TRANSITION })
      }
      if (outcome === 'close') {
        closeOrReturn(springBack)
      } else {
        springBack()
        if (closingSign(side) * swipe > 0) background.settle()
      }
      optionsRef.current.onRelease?.(event, outcome === 'reset')
    },
    [end],
  )

  /** A pointer that left the drawer, or a context menu, ends the drag where the pointer last was. */
  const onAbandon = React.useCallback(() => {
    const event = lastEventRef.current
    if (event) onRelease(event)
    else end()
  }, [onRelease, end])

  return { cancel: end, dragging, onAbandon, onDrag, onPress, onRelease }
}
