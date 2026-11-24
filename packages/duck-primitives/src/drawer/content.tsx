// Ported from vaul (MIT, see ./LICENSE), the Content of src/index.tsx, over this library's DialogContent.
import * as React from 'react'
import { DialogContent } from '../dialog/content'
import { composeEventHandlers } from '../libs/compose-event-handler'
import { useComposedRefs } from '../libs/compose-ref'
import { DrawerNestingContext, useDrawerContext } from './drawer'
import type { IDrawer } from './drawer.types'

const CONTENT_NAME = 'DrawerContent'

export const DrawerContent = React.forwardRef<HTMLDivElement, IDrawer.IContentProps>(
  (props: IDrawer.IScoped<IDrawer.IContentProps>, forwardedRef) => {
    const {
      style,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerOut,
      onContextMenu,
      onOpenAutoFocus,
      onPointerDownOutside,
      onFocusOutside,
      onEscapeKeyDown,
      ...contentProps
    } = props
    const context = useDrawerContext(CONTENT_NAME, props.__scopeDialog)
    const composedRefs = useComposedRefs(forwardedRef, context.contentRef)

    return (
      <DrawerNestingContext.Provider value={context.nesting}>
        <DialogContent
          data-slot="drawer-content"
          data-direction={context.side}
          data-snap-points={context.open && context.snapPoints?.length ? '' : undefined}
          data-dragging={context.dragging ? '' : undefined}
          data-custom-container={context.container ? '' : undefined}
          {...contentProps}
          ref={composedRefs}
          style={{
            // A touch inside moves the drawer, not the page; a scroll area inside still scrolls itself.
            touchAction: 'none',
            ...(context.skipEnterAnimation && context.open ? { animationDuration: '0s' } : null),
            ...style,
          }}
          onPointerDown={composeEventHandlers(onPointerDown, (event) => {
            if (!context.handleOnly) context.onPress(event)
          })}
          onPointerMove={composeEventHandlers(onPointerMove, (event) => {
            if (!context.handleOnly) context.onDrag(event)
          })}
          onPointerUp={composeEventHandlers(onPointerUp, (event) => context.onRelease(event))}
          onPointerOut={composeEventHandlers(onPointerOut, () => context.onAbandon())}
          onContextMenu={composeEventHandlers(onContextMenu, () => context.onAbandon())}
          onOpenAutoFocus={composeEventHandlers(onOpenAutoFocus, (event) => {
            if (!context.autoFocus) event.preventDefault()
          })}
          onPointerDownOutside={composeEventHandlers(onPointerDownOutside, (event) => {
            context.keyboardOpenRef.current = false
            // A drawer that is not modal stays while the page is used around it.
            if (!context.modal || !context.dismissible) event.preventDefault()
          })}
          onFocusOutside={composeEventHandlers(onFocusOutside, (event) => {
            if (!context.modal) event.preventDefault()
          })}
          onEscapeKeyDown={composeEventHandlers(onEscapeKeyDown, (event) => {
            if (!context.dismissible) event.preventDefault()
          })}
        />
      </DrawerNestingContext.Provider>
    )
  },
)

DrawerContent.displayName = CONTENT_NAME
