// Ported from vaul (MIT, see ./LICENSE), the Root of src/index.tsx, onto this library's Dialog: focus, scroll lock,
// layers and modality are the Dialog's, so none of vaul's writes to `document.body.style.pointerEvents` remain.
import * as React from 'react'
import { createDialogContext, Dialog } from '../dialog/dialog'
import { useDirection } from '../direction'
import { useControllableState } from '../hooks/use-controllable-state'
import { CLOSE_THRESHOLD, DRAWER_DURATION_MS, SCROLL_LOCK_TIMEOUT } from './drawer.constants'
import { resolveSide } from './drawer.libs'
import type { IDrawer } from './drawer.types'
import { useDrag } from './use-drag'
import { useKeyboardReposition } from './use-keyboard-reposition'
import { useNestedDrawers } from './use-nested-drawers'
import { useScaleBackground } from './use-scale-background'
import { useSnapPoints } from './use-snap-points'

const DRAWER_NAME = 'Drawer'

export const [DrawerProvider, useDrawerContext] = createDialogContext<IDrawer.IContext>(DRAWER_NAME)

/** The nesting callbacks of the drawer whose content this is, for a `DrawerNestedRoot` inside it. */
export const DrawerNestingContext = React.createContext<IDrawer.INestingContext | null>(null)

/** Calls `onAnimationEnd` once the content's open or close animation has run, or after the drawer's duration when
 * nothing animates. */
function useAnimationEnd(
  contentRef: React.RefObject<HTMLDivElement | null>,
  open: boolean,
  onAnimationEnd: IDrawer.IProps['onAnimationEnd'],
) {
  const callbackRef = React.useRef(onAnimationEnd)
  callbackRef.current = onAnimationEnd
  const previousRef = React.useRef(open)

  React.useEffect(() => {
    if (previousRef.current === open) return
    previousRef.current = open
    const content = contentRef.current
    let done = false
    const finish = () => {
      if (done) return
      done = true
      callbackRef.current?.(open)
    }
    const onEnd = (event: Event) => {
      if (event.target !== content) return
      if (event instanceof TransitionEvent && event.propertyName !== 'transform') return
      finish()
    }
    content?.addEventListener('animationend', onEnd)
    content?.addEventListener('transitionend', onEnd)
    const timer = window.setTimeout(finish, DRAWER_DURATION_MS)
    return () => {
      content?.removeEventListener('animationend', onEnd)
      content?.removeEventListener('transitionend', onEnd)
      window.clearTimeout(timer)
    }
  }, [contentRef, open])
}

const Drawer: React.FC<IDrawer.IProps> = (props) => {
  const {
    children,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    modal = true,
    dir,
    direction = 'bottom',
    dismissible = true,
    handleOnly = false,
    closeThreshold = CLOSE_THRESHOLD,
    scrollLockTimeout = SCROLL_LOCK_TIMEOUT,
    snapPoints,
    fadeFromIndex: fadeFromIndexProp,
    snapToSequentialPoint = false,
    shouldScaleBackground = false,
    setBackgroundColorOnScale = true,
    backgroundColor = 'black',
    noBodyStyles = false,
    nested = false,
    onDrag,
    onRelease,
    onClose,
    onAnimationEnd,
    container,
    repositionInputs = true,
    fixed = false,
    autoFocus = true,
  } = props
  const side = resolveSide(direction, useDirection(dir))
  // Held inside the snap points, so the step it fades across always has both ends.
  const fadeFromIndex = snapPoints?.length
    ? Math.min(Math.max(fadeFromIndexProp ?? snapPoints.length - 1, 0), snapPoints.length - 1)
    : undefined
  const [open = false, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
    caller: DRAWER_NAME,
  })
  const openRef = React.useRef(open)
  openRef.current = open
  const contentRef = React.useRef<HTMLDivElement>(null)
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const keyboardOpenRef = React.useRef(false)
  const openTimeRef = React.useRef<number | null>(null)
  // Open on its first render, it appears in place; every later opening animates.
  const [skipEnterAnimation, setSkipEnterAnimation] = React.useState(open)
  const parentNesting = React.useContext(DrawerNestingContext)
  const onReachLast = React.useCallback(() => {
    openTimeRef.current = Date.now()
  }, [])

  const snap = useSnapPoints({
    activeSnapPoint: props.activeSnapPoint,
    container,
    contentRef,
    fadeFromIndex,
    onReachLast,
    open,
    overlayRef,
    setActiveSnapPoint: props.setActiveSnapPoint,
    side,
    skipEnterAnimation,
    snapPoints,
  })
  const background = useScaleBackground({
    backgroundColor,
    container,
    enabled: shouldScaleBackground && !nested,
    open,
    paintBody: setBackgroundColorOnScale && !noBodyStyles,
    side,
  })
  const drag = useDrag({
    background,
    close: closeDrawer,
    closeThreshold,
    contentRef,
    dismissible,
    fadeFromIndex,
    onDrag: (event, progress) => {
      if (nested) parentNesting?.onNestedDrag(progress)
      onDrag?.(event, progress)
    },
    onRelease: (event, stays) => {
      if (nested) parentNesting?.onNestedRelease(stays)
      onRelease?.(event, stays)
    },
    open,
    openTimeRef,
    overlayRef,
    scrollLockTimeout,
    sequential: snapToSequentialPoint,
    side,
    snap,
  })
  const rest = snap.hasSnapPoints ? (snap.offsets[snap.activeIndex] ?? 0) : 0
  const nesting = useNestedDrawers(contentRef, side, rest)
  const snapTimerRef = React.useRef<number | undefined>(undefined)
  const { cancel: cancelDrag } = drag
  const { setActiveSnapPoint } = snap

  // Hoisted, since the drag above closes through it and it cancels that drag.
  function closeDrawer(fromWithin = false) {
    cancelDrag()
    onClose?.()
    if (!fromWithin) setOpen(false)
    window.clearTimeout(snapTimerRef.current)
    // Back at the first snap point for the next opening, once this one has slid away, and only if it did.
    if (snapPoints)
      snapTimerRef.current = window.setTimeout(() => {
        if (!openRef.current) setActiveSnapPoint(snapPoints[0]!)
      }, DRAWER_DURATION_MS)
  }

  React.useEffect(() => () => window.clearTimeout(snapTimerRef.current), [])

  React.useEffect(() => {
    if (!open) {
      setSkipEnterAnimation(false)
      return
    }
    openTimeRef.current = Date.now()
    // A focused field inside the drawer would otherwise scroll the page smoothly underneath it.
    const root = document.documentElement
    const scrollBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    return () => {
      root.style.scrollBehavior = scrollBehavior
    }
  }, [open])

  // Reported from here, not from its own callbacks, so a nested drawer opened through `open` stacks too.
  const reportedRef = React.useRef(open)
  React.useEffect(() => {
    if (!nested || reportedRef.current === open) return
    reportedRef.current = open
    parentNesting?.onNestedOpenChange(open)
  }, [nested, open, parentNesting])

  useAnimationEnd(contentRef, open, onAnimationEnd)
  useKeyboardReposition({
    contentRef,
    enabled: repositionInputs,
    fixed,
    keyboardOpenRef,
    open,
    snapOffset: snap.hasSnapPoints ? snap.offsets[snap.activeIndex] : undefined,
  })

  const onDialogOpenChange = (next: boolean) => {
    if (!next) closeDrawer(true)
    setOpen(next)
  }

  return (
    <Dialog dir={dir} modal={modal} onOpenChange={onDialogOpenChange} open={open}>
      <DrawerProvider
        activeSnapPoint={snap.activeSnapPoint}
        activeSnapPointIndex={snap.activeIndex}
        autoFocus={autoFocus}
        closeDrawer={closeDrawer}
        container={container}
        contentRef={contentRef}
        dismissible={dismissible}
        dragging={drag.dragging}
        handleOnly={handleOnly}
        keyboardOpenRef={keyboardOpenRef}
        modal={modal}
        nesting={nesting}
        onAbandon={drag.onAbandon}
        onDrag={drag.onDrag}
        onPress={drag.onPress}
        onRelease={drag.onRelease}
        open={open}
        overlayRef={overlayRef}
        overlayShown={snap.overlayShown}
        scope={undefined}
        setActiveSnapPoint={snap.setActiveSnapPoint}
        side={side}
        skipEnterAnimation={skipEnterAnimation}
        snapOffsets={snap.offsets}
        snapPoints={snapPoints}>
        {children}
      </DrawerProvider>
    </Dialog>
  )
}

Drawer.displayName = DRAWER_NAME

export { Drawer }
