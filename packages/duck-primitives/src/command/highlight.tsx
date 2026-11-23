import * as React from 'react'
import { Highlight } from '../highlight'
import type { ICommand } from './command.types'

const HIGHLIGHT_NAME = 'CommandHighlight'

/**
 * The shared `Highlight`, on the item the keyboard or the pointer has highlighted while focus stays in the input.
 * Rendered in the list, beside the items, as an `li`, since the list is a `ul`.
 */
export const CommandHighlight = React.forwardRef<HTMLLIElement, ICommand.IHighlightProps>((props, forwardedRef) => (
  <Highlight
    active="[data-highlighted]"
    asChild
    data-slot="command-highlight"
    items='[data-slot="command-item"]'
    {...props}
    ref={forwardedRef}>
    <li />
  </Highlight>
))

CommandHighlight.displayName = HIGHLIGHT_NAME
