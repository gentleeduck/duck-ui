// Ported from vaul (MIT, see ./LICENSE), onNestedOpenChange, onNestedDrag and onNestedRelease of src/index.tsx. vaul
// put the drawer behind back at 0 when the nested one closed, which threw a drawer resting at a snap point to the
// top; it goes back to where it rested.
import * as React from 'react'
import { DRAWER_DURATION_MS, DRAWER_TRANSITION } from './drawer.constants'
import { closingSign, nestedAt, parseTranslate, setStyles, translate } from './drawer.libs'
import type { IDrawer } from './drawer.types'

export function useNestedDrawers(
  contentRef: React.RefObject<HTMLDivElement | null>,
  side: IDrawer.Side,
  /** Where this drawer rests: its snap point's translate, or 0. */
  rest: number,
): IDrawer.INestingContext {
  const timerRef = React.useRef<number | undefined>(undefined)
  const restRef = React.useRef(rest)
  restRef.current = rest

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  return React.useMemo(() => {
    const behind = (progress: number, transition: string) => {
      const { scale, shift } = nestedAt(window.innerWidth, progress)
      setStyles(contentRef.current, {
        transform: `scale(${scale}) ${translate(side, restRef.current + closingSign(side) * shift)}`,
        transition,
      })
    }
    return {
      onNestedDrag(progress) {
        behind(progress, 'none')
      },
      onNestedOpenChange(open) {
        window.clearTimeout(timerRef.current)
        if (open) {
          behind(0, DRAWER_TRANSITION)
          return
        }
        setStyles(contentRef.current, {
          transform: `scale(1) ${translate(side, restRef.current)}`,
          transition: DRAWER_TRANSITION,
        })
        // Once it has scaled back, the scale goes, so a drag from here moves a plain translate.
        timerRef.current = window.setTimeout(() => {
          const content = contentRef.current
          if (!content) return
          const swipe = parseTranslate(window.getComputedStyle(content).transform, side) ?? restRef.current
          setStyles(content, { transform: translate(side, swipe), transition: 'none' })
        }, DRAWER_DURATION_MS)
      },
      onNestedRelease(open) {
        if (open) behind(0, DRAWER_TRANSITION)
      },
    }
  }, [contentRef, side])
}
