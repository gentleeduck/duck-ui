import * as React from 'react'
import { Highlight } from '../highlight'
import type { IMenu } from './menu.types'

const HIGHLIGHT_NAME = 'MenuHighlight'

/** The shared `Highlight`, landing on a menu's items, a sub-menu's trigger among them. Rendered in the content, beside them. */
export const MenuHighlight = React.forwardRef<HTMLDivElement, IMenu.IHighlightProps>((props, forwardedRef) => (
  <Highlight
    data-slot="menu-highlight"
    items='[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'
    {...props}
    ref={forwardedRef}
  />
))

MenuHighlight.displayName = HIGHLIGHT_NAME
