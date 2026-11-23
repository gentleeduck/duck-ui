import type * as React from 'react'
import type { Primitive } from '../primitive-elements'

export namespace IHighlight {
  export interface IProps extends React.ComponentPropsWithoutRef<typeof Primitive.div> {
    /** A selector for the items it lands on, inside the element it is rendered in. */
    items: string
    /**
     * A selector for the item the list marks as active, for a list that keeps focus elsewhere, as a combobox keeps it
     * in its input. The highlight then sits on that item, following it as it changes, rather than following the
     * pointer and focus.
     */
    active?: string
    /** Whether it follows the pointer as well as focus. Off for items a press cannot act on, as a read-only calendar's. */
    pointer?: boolean
    /**
     * Whether an item that has opened something keeps it while that is open, as a menu's sub-trigger keeps it while its
     * submenu is open. Off for items that expand in place, as a sidebar's groups do, which stay expanded as the pointer
     * moves on.
     */
    hold?: boolean
  }
}
