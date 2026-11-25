import type { Grid } from '@gentleduck/calendar'
import * as React from 'react'
import { enteringFrom, leavingTo, type MotionAttribute } from '../libs/motion-attribute'
import { Presence } from '../presence'
import { Primitive } from '../primitive-elements'
import { useCalendarContext } from './calendar'
import { localeNumber } from './calendar.libs'
import type { ICalendar } from './calendar.types'
import { CalendarDay } from './day'
import { CalendarWeekdays } from './weekdays'

const GRID_NAME = 'CalendarGrid'

type Page = { shown: number; weeks: Grid.ICalendarWeek<Date>[]; motion?: MotionAttribute }

export const CalendarGrid = React.forwardRef<HTMLDivElement, ICalendar.IGridProps>(
  (props: ICalendar.IScoped<ICalendar.IGridProps>, forwardedRef) => {
    const { __scopeCalendar, month = 0, renderWeekday, children, ...gridProps } = props
    const context = useCalendarContext(GRID_NAME, __scopeCalendar)
    const gridDomProps = context.getGridProps()
    const current = context.state.months[month]
    const shown = current?.month.getTime()
    const [pages, setPages] = React.useState<Page[]>(() =>
      current ? [{ shown: current.month.getTime(), weeks: current.weeks }] : [],
    )

    // A new month keeps the last one on the page while it leaves, and each is marked with the way it moves.
    const latest = pages[pages.length - 1]
    if (current && current.month.getTime() !== latest?.shown) {
      const time = current.month.getTime()
      const forward = latest !== undefined && time > latest.shown
      setPages([
        ...(latest ? [{ ...latest, motion: leavingTo(forward) }] : []),
        { shown: time, weeks: current.weeks, motion: latest ? enteringFrom(forward) : undefined },
      ])
    }

    return (
      <Primitive.div data-slot="calendar-grid" {...gridDomProps} {...gridProps} ref={forwardedRef}>
        {children !== undefined && typeof children !== 'function' ? (
          children
        ) : (
          <>
            <CalendarWeekdays __scopeCalendar={__scopeCalendar} renderWeekday={renderWeekday} />
            {pages.map((page) => {
              const isCurrent = page.shown === shown
              return (
                <Presence key={page.shown} present={isCurrent}>
                  <CalendarPage inert={!isCurrent} motion={page.motion}>
                    {(isCurrent && current ? current.weeks : page.weeks).map((week) => (
                      // biome-ignore lint/a11y/useSemanticElements: role="row" on div per WAI-ARIA grid pattern
                      // biome-ignore lint/a11y/useFocusableInteractive: rows are not interactive, their days are
                      <div
                        key={week.weekNumber}
                        role="row"
                        aria-hidden={week.days.every((day) => day.isHidden) || undefined}
                        data-slot="calendar-week">
                        {context.showWeekNumber && (
                          // biome-ignore lint/a11y/useSemanticElements: rowheader on span, as the rows are divs
                          // biome-ignore lint/a11y/useFocusableInteractive: a week number is read, never focused
                          <span
                            role="rowheader"
                            data-slot="calendar-week-number"
                            aria-label={`Week ${week.weekNumber}`}>
                            {localeNumber(week.weekNumber, context.locale?.locale)}
                          </span>
                        )}
                        {week.days.map((day) => (
                          <React.Fragment key={day.date.getTime()}>
                            {children ? children(day) : <CalendarDay __scopeCalendar={__scopeCalendar} day={day} />}
                          </React.Fragment>
                        ))}
                      </div>
                    ))}
                  </CalendarPage>
                </Presence>
              )
            })}
          </>
        )}
      </Primitive.div>
    )
  },
)

CalendarGrid.displayName = GRID_NAME

/** One month's weeks. A leaving page is inert, so neither Tab nor a screen reader reaches it as it goes. */
const CalendarPage = React.forwardRef<
  HTMLDivElement,
  { inert: boolean; motion: MotionAttribute | undefined; children: React.ReactNode }
>(({ inert, motion, children }, forwardedRef) => (
  // biome-ignore lint/a11y/useSemanticElements: rowgroup on div, as the grid's rows are divs
  <div ref={forwardedRef} role="rowgroup" data-slot="calendar-page" data-motion={motion} inert={inert || undefined}>
    {children}
  </div>
))
