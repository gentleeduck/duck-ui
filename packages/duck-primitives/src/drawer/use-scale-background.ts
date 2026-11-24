// Ported from vaul (MIT, see ./LICENSE), src/use-scale-background.ts and the wrapper writes of src/index.tsx, with
// vaul PRs #552 (the colour behind the page), #557 (the safe-area inset while dragging) and #562 (scaled by the
// wrapper's own size, not the window's).
import * as React from 'react'
import { BORDER_RADIUS, DRAWER_DURATION_MS, DRAWER_EASE, WRAPPER_SELECTOR } from './drawer.constants'
import { backgroundAt, backgroundScale, isVertical, setStyles } from './drawer.libs'
import type { IDrawer } from './drawer.types'

interface IScaleBackgroundOptions {
  enabled: boolean
  open: boolean
  side: IDrawer.Side
  container: HTMLElement | null | undefined
  paintBody: boolean
  backgroundColor: string
}

let warned = false

/** The page wrapper inside the drawer's container first, so a drawer rendered into a frame scales only that frame. */
function findWrapper(container: HTMLElement | null | undefined) {
  return (
    container?.querySelector<HTMLElement>(WRAPPER_SELECTOR) ?? document.querySelector<HTMLElement>(WRAPPER_SELECTOR)
  )
}

function baseScale(wrapper: HTMLElement, side: IDrawer.Side) {
  const extent = isVertical(side)
    ? wrapper.offsetHeight || window.innerHeight
    : wrapper.offsetWidth || window.innerWidth
  return backgroundScale(extent)
}

const shifted = (side: IDrawer.Side, scale: number, share: number | string) => {
  const gap = `calc((env(safe-area-inset-top) + 14px) * ${share})`
  return `scale(${scale}) ${isVertical(side) ? `translate3d(0, ${gap}, 0)` : `translate3d(${gap}, 0, 0)`}`
}

interface IRestore {
  body: string
  wrapper: string
  transform: string
  radius: string
  timer?: number
}

export function useScaleBackground({
  enabled,
  open,
  side,
  container,
  paintBody,
  backgroundColor,
}: IScaleBackgroundOptions) {
  // What the page had before a drawer scaled it, kept while it eases back so an opening then finds it.
  const restoringRef = React.useRef<IRestore | null>(null)

  React.useEffect(() => {
    if (!open || !enabled) return
    const wrapper = findWrapper(container)
    if (!wrapper) {
      if (process.env.NODE_ENV !== 'production' && !warned) {
        warned = true
        console.warn(
          'Drawer: shouldScaleBackground found no element marked data-drawer-wrapper. Put the attribute on the element that wraps your page, or pass shouldScaleBackground={false}.',
        )
      }
      return
    }
    const body = document.body
    let before = restoringRef.current
    if (before) window.clearTimeout(before.timer)
    else
      before = {
        body: body.style.background,
        radius: wrapper.style.borderRadius,
        transform: wrapper.style.transform,
        wrapper: wrapper.style.cssText,
      }
    restoringRef.current = null
    const motion = {
      'transform-origin': isVertical(side) ? 'top' : 'left',
      'transition-duration': `${DRAWER_DURATION_MS}ms`,
      'transition-property': 'transform, border-radius',
      'transition-timing-function': DRAWER_EASE,
    }
    if (paintBody) body.style.background = backgroundColor
    setStyles(wrapper, {
      ...motion,
      'border-radius': `${BORDER_RADIUS}px`,
      overflow: 'hidden',
      transform: shifted(side, baseScale(wrapper, side), 1),
    })
    const restore = before
    return () => {
      // Only the scale goes back here, with the transition on, so it eases to full size; dropping the transition in the
      // same write snapped it there. The page's own styles and the body's colour return once it has.
      setStyles(wrapper, { ...motion, 'border-radius': restore.radius, transform: restore.transform })
      restore.timer = window.setTimeout(() => {
        wrapper.style.cssText = restore.wrapper
        body.style.background = restore.body
        restoringRef.current = null
      }, DRAWER_DURATION_MS)
      restoringRef.current = restore
    }
  }, [open, enabled, container, side, paintBody, backgroundColor])

  return React.useMemo(
    () => ({
      /** The page part way back to full size during a drag, with `progress` 0 open and 1 closed. */
      follow(progress: number) {
        const wrapper = enabled ? findWrapper(container) : null
        if (!wrapper) return
        const { radius, scale, shift } = backgroundAt(baseScale(wrapper, side), progress)
        setStyles(wrapper, {
          'border-radius': `${radius}px`,
          transform: shifted(side, scale, shift),
          transition: 'none',
        })
      },
      /** Back to fully scaled once a drag lets go without closing. */
      settle() {
        const wrapper = enabled ? findWrapper(container) : null
        if (!wrapper) return
        setStyles(wrapper, {
          'border-radius': `${BORDER_RADIUS}px`,
          transform: shifted(side, baseScale(wrapper, side), 1),
          transition: `transform ${DRAWER_DURATION_MS}ms ${DRAWER_EASE}, border-radius ${DRAWER_DURATION_MS}ms ${DRAWER_EASE}`,
        })
      },
    }),
    [enabled, container, side],
  )
}
