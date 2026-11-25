import * as React from 'react'
import { Highlight } from '../highlight'
import { useCalendarContext } from './calendar'
import type { ICalendar } from './calendar.types'

const HIGHLIGHT_NAME = 'CalendarHighlight'

const ITEMS = '[data-slot="calendar-day"], [data-slot="calendar-month"], [data-slot="calendar-year"]'

/**
 * The shared `Highlight`, landing on the days and on the month and year cells. Rendered beside the grid. Read-only, it
 * follows only the keyboard, since the pointer can pick nothing.
 */
export const CalendarHighlight = React.forwardRef<HTMLDivElement, ICalendar.IHighlightProps>(
  (props: ICalendar.IScoped<ICalendar.IHighlightProps>, forwardedRef) => {
    const { __scopeCalendar, ...highlightProps } = props
    const { readOnly } = useCalendarContext(HIGHLIGHT_NAME, __scopeCalendar)

    return (
      <Highlight
        data-slot="calendar-highlight"
        items={ITEMS}
        pointer={!readOnly}
        {...highlightProps}
        ref={forwardedRef}
      />
    )
  },
)

CalendarHighlight.displayName = HIGHLIGHT_NAME
