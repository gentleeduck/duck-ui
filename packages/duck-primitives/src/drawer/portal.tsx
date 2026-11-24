import type * as React from 'react'
import { DialogPortal } from '../dialog/portal'
import { useDrawerContext } from './drawer'
import type { IDrawer } from './drawer.types'

const PORTAL_NAME = 'DrawerPortal'

/** The Dialog's portal, rendering into the drawer's `container` unless given one of its own. */
export const DrawerPortal: React.FC<IDrawer.IPortalProps> = (props: IDrawer.IScoped<IDrawer.IPortalProps>) => {
  const context = useDrawerContext(PORTAL_NAME, props.__scopeDialog)
  return <DialogPortal {...props} container={props.container ?? context.container ?? undefined} />
}

DrawerPortal.displayName = PORTAL_NAME
