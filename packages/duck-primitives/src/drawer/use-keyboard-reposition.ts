// Ported from vaul (MIT, see ./LICENSE), the visualViewport effect of src/index.tsx, with vaul PRs #633 (only a field
// inside this drawer counts, Android's pan mode, a first snap point of index 0), #636 (ignore the transient heights
// iOS reports while its toolbars animate) and #539 (Android restores the height itself), and listening only while open.
import * as React from 'react'
import { KEYBOARD_CHANGE_THRESHOLD, WINDOW_TOP_OFFSET } from './drawer.constants'
import { isAndroid, isMobileFirefox, isTextField } from './drawer.libs'

interface IKeyboardRepositionOptions {
  enabled: boolean
  open: boolean
  fixed: boolean
  contentRef: React.RefObject<HTMLDivElement | null>
  keyboardOpenRef: React.RefObject<boolean>
  /** The active snap point's translate, which the keyboard's height is measured on top of. */
  snapOffset: number | undefined
}

/** A height iOS reports for a frame while its toolbars move, 0 or a sliver, is kept out of the maths. */
export function trustedViewportHeight(raw: number | undefined, total: number, lastGood: number) {
  const fallback = lastGood > 0 ? lastGood : total
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return fallback
  if (total > 300 && raw < 100) return fallback
  return Math.min(raw, total)
}

export function useKeyboardReposition({
  enabled,
  open,
  fixed,
  contentRef,
  keyboardOpenRef,
  snapOffset,
}: IKeyboardRepositionOptions) {
  React.useEffect(() => {
    const viewport = window.visualViewport
    if (!enabled || !open || !viewport) return
    let lastGoodHeight = 0
    let initialHeight = 0
    let previousDiff = 0

    const onViewportChange = () => {
      const content = contentRef.current
      const focused = document.activeElement
      if (!content) return
      if (!(isTextField(focused) && content.contains(focused)) && !keyboardOpenRef.current) return

      const total = window.innerHeight
      const viewportHeight = trustedViewportHeight(viewport.height, total, lastGoodHeight)
      lastGoodHeight = viewportHeight
      let diff = total - viewportHeight
      // Android's pan mode keeps the height and moves the page up instead.
      if (diff <= 0 && viewport.offsetTop > 0) diff = viewport.offsetTop
      const { height, top } = content.getBoundingClientRect()
      const tallEnough = height > total * 0.8
      if (!initialHeight) initialHeight = height

      if (Math.abs(previousDiff - diff) > KEYBOARD_CHANGE_THRESHOLD) keyboardOpenRef.current = !keyboardOpenRef.current
      if (snapOffset !== undefined) diff += snapOffset
      previousDiff = diff

      if (height > viewportHeight || keyboardOpenRef.current) {
        const fitted = height > viewportHeight ? viewportHeight - (tallEnough ? top : WINDOW_TOP_OFFSET) : height
        content.style.height = fixed
          ? `${Math.max(height - Math.max(diff, 0), 0)}px`
          : `${Math.max(fitted, viewportHeight - top)}px`
      } else if (!isMobileFirefox() && !isAndroid()) {
        content.style.height = `${initialHeight}px`
      }

      content.style.bottom = snapOffset !== undefined && !keyboardOpenRef.current ? '0px' : `${Math.max(diff, 0)}px`
    }

    viewport.addEventListener('resize', onViewportChange)
    return () => viewport.removeEventListener('resize', onViewportChange)
  }, [enabled, open, fixed, contentRef, keyboardOpenRef, snapOffset])
}
