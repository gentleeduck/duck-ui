// Ported from vaul (MIT, see ./LICENSE), src/use-snap-points.ts. vaul placed an opening drawer through CSS variables
// in a stylesheet it injected; here the hook writes the transform itself.
import * as React from 'react'
import { useControllableState } from '../hooks/use-controllable-state'
import { useLayoutEffect } from '../hooks/use-layout-effect'
import { DRAWER_TRANSITION, OVERLAY_TRANSITION } from './drawer.constants'
import { closingSign, isVertical, overlayShownAt, setStyles, snapOffsets, translate } from './drawer.libs'
import type { IDrawer } from './drawer.types'

interface ISnapPointsOptions {
  snapPoints: readonly IDrawer.SnapPoint[] | undefined
  activeSnapPoint: IDrawer.SnapPoint | null | undefined
  setActiveSnapPoint: IDrawer.IProps['setActiveSnapPoint']
  fadeFromIndex: number | undefined
  side: IDrawer.Side
  open: boolean
  skipEnterAnimation: boolean
  container: HTMLElement | null | undefined
  contentRef: React.RefObject<HTMLDivElement | null>
  overlayRef: React.RefObject<HTMLDivElement | null>
  /** Reaching the last snap point, where the content may start to scroll. */
  onReachLast(): void
}

function measure(container: HTMLElement | null | undefined) {
  if (container) {
    const { width, height } = container.getBoundingClientRect()
    return { height, width }
  }
  return { height: window.innerHeight, width: window.innerWidth }
}

const offscreen = (side: IDrawer.Side) => {
  const shift = `${closingSign(side) * 100}%`
  return isVertical(side) ? `translate3d(0, ${shift}, 0)` : `translate3d(${shift}, 0, 0)`
}

const NO_SNAP_POINTS: readonly IDrawer.SnapPoint[] = []

export function useSnapPoints(options: ISnapPointsOptions) {
  const { snapPoints, fadeFromIndex, side, open, skipEnterAnimation, container, contentRef, overlayRef, onReachLast } =
    options
  const points = snapPoints ?? NO_SNAP_POINTS
  const [activeSnapPoint, setActiveSnapPoint] = useControllableState<IDrawer.SnapPoint | null>({
    prop: options.activeSnapPoint,
    defaultProp: points[0] ?? null,
    onChange: (snapPoint) => options.setActiveSnapPoint?.(snapPoint),
    caller: 'Drawer',
  })
  const hasSnapPoints = points.length > 0
  const [size, setSize] = React.useState({ height: 0, width: 0 })

  useLayoutEffect(() => {
    if (!hasSnapPoints || !open) return
    const onResize = () => setSize(measure(container))
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [hasSnapPoints, open, container])

  const offsets = React.useMemo(() => snapOffsets(points, side, size), [points, side, size])
  const activeIndex = points.indexOf(activeSnapPoint ?? Number.NaN)
  const overlayShown = !hasSnapPoints || overlayShownAt(activeIndex, fadeFromIndex, offsets.length)

  const place = React.useCallback(
    (index: number, animate: boolean) => {
      const transition = animate ? { transition: DRAWER_TRANSITION } : { transition: 'none' }
      setStyles(contentRef.current, { ...transition, transform: translate(side, offsets[index]!) })
      setStyles(overlayRef.current, {
        opacity: overlayShownAt(index, fadeFromIndex, offsets.length) ? '1' : '0',
        transition: animate ? OVERLAY_TRANSITION : 'none',
      })
    },
    [contentRef, overlayRef, side, offsets, fadeFromIndex],
  )

  const snapTo = React.useCallback(
    (index: number) => {
      place(index, true)
      if (index === offsets.length - 1) onReachLast()
      setActiveSnapPoint(points[index]!)
    },
    [place, offsets.length, onReachLast, setActiveSnapPoint, points],
  )

  const enteredRef = React.useRef(false)

  // On open the drawer starts off screen and slides to its snap point; after that every change of snap point or
  // screen size moves it there.
  useLayoutEffect(() => {
    if (!open) {
      enteredRef.current = false
      return
    }
    const content = contentRef.current
    if (!hasSnapPoints || activeIndex < 0 || !content || size.height + size.width === 0) return
    if (enteredRef.current) {
      place(activeIndex, true)
      return
    }
    enteredRef.current = true
    if (skipEnterAnimation) {
      place(activeIndex, false)
      return
    }
    setStyles(content, { transform: offscreen(side), transition: 'none' })
    setStyles(overlayRef.current, { opacity: '0', transition: 'none' })
    // Reading layout makes the browser start from off screen, so the transition below runs.
    content.getBoundingClientRect()
    place(activeIndex, true)
  }, [open, hasSnapPoints, activeIndex, size, skipEnterAnimation, place, side, contentRef, overlayRef])

  return {
    activeIndex,
    activeSnapPoint,
    hasSnapPoints,
    offsets,
    overlayShown,
    setActiveSnapPoint,
    snapTo,
  }
}
