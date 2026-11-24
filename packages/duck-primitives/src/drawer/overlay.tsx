// Ported from vaul (MIT, see ./LICENSE), the Overlay of src/index.tsx, over this library's DialogOverlay, which
// renders only for a modal drawer and locks the page's scroll.
import * as React from 'react'
import { DialogOverlay } from '../dialog/overlay'
import { composeEventHandlers } from '../libs/compose-event-handler'
import { useComposedRefs } from '../libs/compose-ref'
import { useDrawerContext } from './drawer'
import type { IDrawer } from './drawer.types'

const OVERLAY_NAME = 'DrawerOverlay'

export const DrawerOverlay = React.forwardRef<HTMLDivElement, IDrawer.IOverlayProps>(
  (props: IDrawer.IScoped<IDrawer.IOverlayProps>, forwardedRef) => {
    const { onPointerUp, ...overlayProps } = props
    const context = useDrawerContext(OVERLAY_NAME, props.__scopeDialog)
    const composedRefs = useComposedRefs(forwardedRef, context.overlayRef)
    return (
      <DialogOverlay
        data-slot="drawer-overlay"
        data-snap-points={context.open && context.snapPoints?.length ? '' : undefined}
        data-overlay-shown={context.overlayShown ? '' : undefined}
        {...overlayProps}
        ref={composedRefs}
        // A drag that lets go over the overlay still ends.
        onPointerUp={composeEventHandlers(onPointerUp, (event) => context.onRelease(event))}
      />
    )
  },
)

DrawerOverlay.displayName = OVERLAY_NAME
