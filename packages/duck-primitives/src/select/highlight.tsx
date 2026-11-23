import * as React from 'react'
import { Highlight } from '../highlight'
import type { ISelect } from './select.types'

const HIGHLIGHT_NAME = 'SelectHighlight'

/** The shared `Highlight`, landing on the select's options. Rendered in the viewport, beside them. */
export const SelectHighlight = React.forwardRef<HTMLDivElement, ISelect.IHighlightProps>((props, forwardedRef) => (
  <Highlight data-slot="select-highlight" items='[role="option"]' {...props} ref={forwardedRef} />
))

SelectHighlight.displayName = HIGHLIGHT_NAME
