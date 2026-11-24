// Ported from vaul (MIT, see ./LICENSE), the NestedRoot of src/index.tsx.
import * as React from 'react'
import { Drawer, DrawerNestingContext } from './drawer'
import type { IDrawer } from './drawer.types'

/** A drawer opened from another drawer's content, which scales back behind it while it is open. */
export const DrawerNestedRoot: React.FC<IDrawer.IProps> = (props) => {
  if (!React.useContext(DrawerNestingContext)) throw new Error('DrawerNestedRoot must be placed in another drawer')
  return <Drawer {...props} nested />
}

DrawerNestedRoot.displayName = 'DrawerNestedRoot'
