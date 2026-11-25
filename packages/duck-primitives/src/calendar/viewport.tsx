import * as React from 'react'
import { useResizeObserver } from '../hooks/use-resize-observer'
import { useComposedRefs } from '../libs/compose-ref'
import { Primitive } from '../primitive-elements'
import { useCalendarContext } from './calendar'
import type { ICalendar } from './calendar.types'

const VIEWPORT_NAME = 'CalendarViewport'

/**
 * Holds the grids and views and writes the size of what they show as `--gentleduck-calendar-viewport-width` and
 * `-height`, as NavigationMenu.Viewport does, so a month of more weeks or another view can resize it smoothly.
 * The size is the content's, measured from an inner element sized to it.
 */
export const CalendarViewport = React.forwardRef<HTMLDivElement, ICalendar.IViewportProps>(
  (props: ICalendar.IScoped<ICalendar.IViewportProps>, forwardedRef) => {
    const { __scopeCalendar, children, ...viewportProps } = props
    useCalendarContext(VIEWPORT_NAME, __scopeCalendar)
    const viewportRef = React.useRef<HTMLDivElement>(null)
    const composedRefs = useComposedRefs(forwardedRef, viewportRef)
    const [content, setContent] = React.useState<HTMLDivElement | null>(null)

    // Written onto the node rather than kept in state, so a resize re-renders nothing.
    useResizeObserver(content, (node) => {
      viewportRef.current?.style.setProperty('--gentleduck-calendar-viewport-width', `${node.offsetWidth}px`)
      viewportRef.current?.style.setProperty('--gentleduck-calendar-viewport-height', `${node.offsetHeight}px`)
    })

    return (
      <Primitive.div data-slot="calendar-viewport" {...viewportProps} ref={composedRefs}>
        <div data-slot="calendar-viewport-content" ref={setContent} style={{ width: 'max-content' }}>
          {children}
        </div>
      </Primitive.div>
    )
  },
)

CalendarViewport.displayName = VIEWPORT_NAME
