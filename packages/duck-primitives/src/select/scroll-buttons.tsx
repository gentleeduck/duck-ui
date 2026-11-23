import * as React from 'react'
import { useLayoutEffect } from '../hooks/use-layout-effect'
import { composeEventHandlers } from '../libs/compose-event-handler'
import { useComposedRefs } from '../libs/compose-ref'
import { getRootActiveElement } from '../libs/shared-utils'
import { Primitive } from '../primitive-elements'
import {
  useCollection,
  useSelectContentContext,
  useSelectContentLayoutContext,
  useSelectContext,
  useSelectViewportContext,
} from './select'
import type { ISelect } from './select.types'

// Options a second: slow enough at first to stop on the one wanted, building to one every 50ms.
const START_SPEED = 5
const TOP_SPEED = 20
const RAMP_MS = 600

const SCROLL_UP_BUTTON_NAME = 'SelectScrollUpButton'

export const SelectScrollUpButton = React.forwardRef<HTMLDivElement, ISelect.IScrollUpButtonProps>(
  (props: ISelect.IScoped<ISelect.IScrollUpButtonProps>, forwardedRef) => {
    const contentContext = useSelectContentContext(SCROLL_UP_BUTTON_NAME, props.__scopeSelect)
    const layoutContext = useSelectContentLayoutContext(SCROLL_UP_BUTTON_NAME, props.__scopeSelect)
    const viewportContext = useSelectViewportContext(SCROLL_UP_BUTTON_NAME, props.__scopeSelect)
    const [canScrollUp, setCanScrollUp] = React.useState(false)
    const ref = React.useRef<HTMLDivElement>(null)
    const composedRefs = useComposedRefs(forwardedRef, viewportContext.onScrollButtonChange, ref)
    const keepsPlace = contentContext.position === 'popper'

    useLayoutEffect(() => {
      if (layoutContext.viewport && layoutContext.isPositioned) {
        const viewport = layoutContext.viewport
        // Over a popper list it goes once no more than its own height is left above, which it gives back as it goes.
        const handleScroll = () =>
          setCanScrollUp(viewport.scrollTop > (keepsPlace ? (ref.current?.offsetHeight ?? 0) : 0))
        handleScroll()
        viewport.addEventListener('scroll', handleScroll)
        return () => viewport.removeEventListener('scroll', handleScroll)
      }
    }, [layoutContext.viewport, layoutContext.isPositioned, keepsPlace])

    return canScrollUp ? (
      <SelectScrollButtonImpl {...props} data-slot="select-scroll-up-button" direction="up" ref={composedRefs} />
    ) : null
  },
)

SelectScrollUpButton.displayName = SCROLL_UP_BUTTON_NAME
const SCROLL_DOWN_BUTTON_NAME = 'SelectScrollDownButton'

export const SelectScrollDownButton = React.forwardRef<HTMLDivElement, ISelect.IScrollDownButtonProps>(
  (props: ISelect.IScoped<ISelect.IScrollDownButtonProps>, forwardedRef) => {
    const layoutContext = useSelectContentLayoutContext(SCROLL_DOWN_BUTTON_NAME, props.__scopeSelect)
    const viewportContext = useSelectViewportContext(SCROLL_DOWN_BUTTON_NAME, props.__scopeSelect)
    const [canScrollDown, setCanScrollDown] = React.useState(false)
    const ref = React.useRef<HTMLDivElement>(null)
    const composedRefs = useComposedRefs(forwardedRef, viewportContext.onScrollButtonChange, ref)

    useLayoutEffect(() => {
      if (layoutContext.viewport && layoutContext.isPositioned) {
        const viewport = layoutContext.viewport
        const handleScroll = () => {
          // It goes once no more than its own height is left below, which the viewport takes back, so the list ends
          // flush rather than dropping by that height. ceil because zoomed UIs report fractional scrollTop.
          const end = viewport.scrollHeight - viewport.clientHeight - (ref.current?.offsetHeight ?? 0)
          setCanScrollDown(Math.ceil(viewport.scrollTop) < end)
        }
        handleScroll()
        viewport.addEventListener('scroll', handleScroll)
        return () => viewport.removeEventListener('scroll', handleScroll)
      }
    }, [layoutContext.viewport, layoutContext.isPositioned])

    return canScrollDown ? (
      <SelectScrollButtonImpl {...props} data-slot="select-scroll-down-button" direction="down" ref={composedRefs} />
    ) : null
  },
)

SelectScrollDownButton.displayName = SCROLL_DOWN_BUTTON_NAME

const SelectScrollButtonImpl = React.forwardRef<HTMLDivElement, ISelect.IScoped<ISelect.IScrollButtonImplProps>>(
  (props, forwardedRef) => {
    const { __scopeSelect, direction, ...scrollIndicatorProps } = props
    const context = useSelectContext('SelectScrollButton', __scopeSelect)
    const contentContext = useSelectContentContext('SelectScrollButton', __scopeSelect)
    const layoutContext = useSelectContentLayoutContext('SelectScrollButton', __scopeSelect)
    // biome-ignore lint/style/noNonNullAssertion: rendered, so set before its effects run and until they are cleaned up
    const ref = React.useRef<HTMLDivElement>(null!)
    const composedRefs = useComposedRefs(forwardedRef, ref)
    const frameRef = React.useRef(0)
    const getItems = useCollection(__scopeSelect)
    const keepsPlace = contentContext.position === 'popper'

    const stopAutoScroll = React.useCallback(() => {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
    }, [])

    // A layout cleanup, so no frame runs between its element going and the glide stopping.
    useLayoutEffect(() => stopAutoScroll, [stopAutoScroll])

    useLayoutEffect(() => {
      const viewport = layoutContext.viewport
      // A popper list's viewport starts below this button, so the list is scrolled on by its height while it is there
      // and stays where it was on screen. An item-aligned list places itself around the button instead.
      const height = keepsPlace && direction === 'up' ? ref.current.offsetHeight : 0
      if (viewport && height) viewport.scrollTop += height
      // Mounting the button shrinks the viewport and may hide part of the active item.
      const activeItem = getItems().find(
        (item) => item.ref.current && item.ref.current === getRootActiveElement(item.ref.current),
      )
      activeItem?.ref.current?.scrollIntoView({ block: 'nearest' })
      return () => {
        if (viewport && height) viewport.scrollTop = Math.max(0, viewport.scrollTop - height)
      }
    }, [getItems, keepsPlace, direction, layoutContext.viewport])

    const startAutoScroll = () => {
      const { viewport, selectedItem } = layoutContext
      if (frameRef.current || !viewport || !selectedItem) return
      let start: number | undefined
      let last: number | undefined
      let at = viewport.scrollTop
      const glide = (now: number) => {
        start ??= now
        // A wheel or the keyboard may have moved the list since the last frame.
        if (Math.abs(viewport.scrollTop - at) >= 1) at = viewport.scrollTop
        const ramp = Math.min(1, (now - start) / RAMP_MS)
        const speed = (START_SPEED + (TOP_SPEED - START_SPEED) * ramp * ramp) * selectedItem.offsetHeight
        // A frame held up by a busy page moves the list no further than a short one.
        const by = (speed * Math.min(now - (last ?? now), 50)) / 1000
        last = now
        // It stops where its button goes, so the list ends without a jump.
        const height = ref.current.offsetHeight
        at =
          direction === 'up'
            ? Math.max(keepsPlace ? height : 0, at - by)
            : Math.min(viewport.scrollHeight - viewport.clientHeight - height, at + by)
        viewport.scrollTop = at
        frameRef.current = requestAnimationFrame(glide)
      }
      frameRef.current = requestAnimationFrame(glide)
    }

    return (
      <Primitive.div
        data-slot="select-scroll-button"
        aria-hidden
        dir={context.dir}
        {...scrollIndicatorProps}
        ref={composedRefs}
        style={{ flexShrink: 0, ...scrollIndicatorProps.style }}
        onPointerDown={composeEventHandlers(scrollIndicatorProps.onPointerDown, startAutoScroll)}
        onPointerMove={composeEventHandlers(scrollIndicatorProps.onPointerMove, () => {
          contentContext.onItemLeave?.()
          startAutoScroll()
        })}
        onPointerLeave={composeEventHandlers(scrollIndicatorProps.onPointerLeave, stopAutoScroll)}
      />
    )
  },
)

SelectScrollButtonImpl.displayName = 'SelectScrollButtonImpl'
