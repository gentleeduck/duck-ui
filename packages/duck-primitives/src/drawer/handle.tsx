// Ported from vaul (MIT, see ./LICENSE), the Handle of src/index.tsx. With snap points it is a button a keyboard can
// use; vaul's was hidden from everyone but a pointer.
import * as React from 'react'
import { composeEventHandlers } from '../libs/compose-event-handler'
import { Primitive } from '../primitive-elements'
import { useDrawerContext } from './drawer'
import { DOUBLE_TAP_MS, LONG_HANDLE_PRESS_MS } from './drawer.constants'
import type { IDrawer } from './drawer.types'

const HANDLE_NAME = 'DrawerHandle'

export const DrawerHandle = React.forwardRef<HTMLDivElement, IDrawer.IHandleProps>(
  (props: IDrawer.IScoped<IDrawer.IHandleProps>, forwardedRef) => {
    const {
      __scopeDialog,
      preventCycle = false,
      children,
      onClick,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerCancel,
      ...handleProps
    } = props
    const context = useDrawerContext(HANDLE_NAME, __scopeDialog)
    const longPressTimerRef = React.useRef<number | undefined>(undefined)
    const longPressedRef = React.useRef(false)
    const tapTimerRef = React.useRef<number | undefined>(undefined)
    const snapPoints = context.snapPoints
    const cycles = !!snapPoints?.length

    React.useEffect(
      () => () => {
        window.clearTimeout(longPressTimerRef.current)
        window.clearTimeout(tapTimerRef.current)
      },
      [],
    )

    // The next snap point, or closed from the last one; one that cannot be dismissed starts over instead.
    const cycle = () => {
      if (!snapPoints?.length || context.dragging || preventCycle) return
      const last = context.activeSnapPointIndex === snapPoints.length - 1
      if (last && context.dismissible) context.closeDrawer()
      else context.setActiveSnapPoint(snapPoints[last ? 0 : context.activeSnapPointIndex + 1]!)
    }

    return (
      <Primitive.div
        data-slot="drawer-handle"
        role={cycles ? 'button' : undefined}
        tabIndex={cycles ? 0 : undefined}
        aria-label={cycles ? 'Resize Drawer' : undefined}
        aria-hidden={cycles ? undefined : true}
        {...handleProps}
        ref={forwardedRef}
        onClick={composeEventHandlers(onClick, () => {
          window.clearTimeout(longPressTimerRef.current)
          if (longPressedRef.current) {
            longPressedRef.current = false
            return
          }
          // A second tap inside the window is a double tap, which moves nothing.
          if (tapTimerRef.current !== undefined) {
            window.clearTimeout(tapTimerRef.current)
            tapTimerRef.current = undefined
            return
          }
          tapTimerRef.current = window.setTimeout(() => {
            tapTimerRef.current = undefined
            cycle()
          }, DOUBLE_TAP_MS)
        })}
        onKeyDown={composeEventHandlers(onKeyDown, (event) => {
          if (!cycles || (event.key !== 'Enter' && event.key !== ' ')) return
          event.preventDefault()
          cycle()
        })}
        onPointerDown={composeEventHandlers(onPointerDown, (event) => {
          if (context.handleOnly) context.onPress(event)
          longPressedRef.current = false
          // A long press drags or rests; it is not a tap.
          longPressTimerRef.current = window.setTimeout(() => {
            longPressedRef.current = true
          }, LONG_HANDLE_PRESS_MS)
        })}
        onPointerMove={composeEventHandlers(onPointerMove, (event) => {
          if (context.handleOnly) context.onDrag(event)
        })}
        onPointerCancel={composeEventHandlers(onPointerCancel, () => {
          window.clearTimeout(longPressTimerRef.current)
          longPressedRef.current = false
        })}>
        {/* A 44px target around a handle drawn smaller. */}
        <span data-slot="drawer-handle-hitarea" aria-hidden="true">
          {children}
        </span>
      </Primitive.div>
    )
  },
)

DrawerHandle.displayName = HANDLE_NAME
