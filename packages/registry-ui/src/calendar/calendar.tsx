'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import { cn } from '@gentleduck/libs/cn'
import * as CalendarPrimitive from '@gentleduck/primitives/calendar'
import * as React from 'react'
import { callCalendarSelectHandler, shortenedWeekdays, shortenWeekday } from './calendar.libs'
import type { ICalendarFooterProps, ICalendarFrameProps, ICalendarProps } from './calendar.types'
import { CalendarDay } from './calendar-day'
import { CalendarCaption, CalendarHeader } from './calendar-header'

const DEFAULT_ADAPTER = new NativeAdapter()

/** Sized to the month it shows, as NavigationMenu's viewport is, and clipped so a month sliding past its edge stays in. */
const VIEWPORT =
  'relative mx-auto h-(--gentleduck-calendar-viewport-height) w-(--gentleduck-calendar-viewport-width) isolate overflow-clip transition-[width,height] duration-200 ease-(--gentleduck-motion-ease) [overflow-clip-margin:4px] motion-reduce:transition-none [&>[data-slot=calendar-viewport-content]]:relative'

/** A tint of the text colour laid over the day, so it shows on a range's band as well as on a bare day. */
const HIGHLIGHT =
  'z-20 rounded-md bg-foreground/6 opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

/**
 * The weekday row over the weeks, which share one cell so the month leaving and the one coming overlap. The one
 * leaving takes no height, and each moves as NavigationMenu's content does: 13rem in from one side, out by the other.
 */
const GRID = cn(
  'grid gap-2 [&_[role=row]]:flex',
  '[&_[data-slot=calendar-weekday]]:flex-1 [&_[data-slot=calendar-weekday]]:select-none [&_[data-slot=calendar-weekday]]:text-center [&_[data-slot=calendar-weekday]]:font-normal [&_[data-slot=calendar-weekday]]:text-[0.8rem] [&_[data-slot=calendar-weekday]]:text-muted-foreground [&_[data-slot=calendar-weekday]]:no-underline',
  '[&_[data-slot^=calendar-week-number]]:flex [&_[data-slot^=calendar-week-number]]:w-(--gentleduck-calendar-cell) [&_[data-slot^=calendar-week-number]]:shrink-0 [&_[data-slot^=calendar-week-number]]:select-none [&_[data-slot^=calendar-week-number]]:items-center [&_[data-slot^=calendar-week-number]]:justify-center [&_[data-slot^=calendar-week-number]]:text-[0.8rem] [&_[data-slot^=calendar-week-number]]:text-muted-foreground',
  '[&_[data-slot=calendar-page]]:animation-duration-200 [&_[data-slot=calendar-page]]:flex [&_[data-slot=calendar-page]]:flex-col [&_[data-slot=calendar-page]]:gap-2 [&_[data-slot=calendar-page]]:ease-(--gentleduck-motion-ease) [&_[data-slot=calendar-page]]:[grid-area:2/1] [&_[data-slot=calendar-page]]:motion-reduce:animate-none',
  '[&_[data-motion^=from-]]:fade-in [&_[data-motion^=to-]]:fade-out [&_[data-motion^=from-]]:animate-in [&_[data-motion^=to-]]:h-0 [&_[data-motion^=to-]]:animate-out',
  '[&_[data-motion=from-end]]:slide-in-from-end-52 [&_[data-motion=from-start]]:slide-in-from-start-52 [&_[data-motion=to-end]]:slide-out-to-end-52 [&_[data-motion=to-start]]:slide-out-to-start-52',
)

/** What Calendar and MotionCalendar share; MotionCalendar hands it a tap-scaled `button` and wraps it in its entrance. */
const CalendarFrame = React.forwardRef<HTMLDivElement, ICalendarFrameProps>(
  (
    {
      className,
      adapter = DEFAULT_ADAPTER,
      buttonVariant = 'ghost',
      mode = 'single',
      onSelect,
      locale,
      weekStartDay,
      weekdayFormat,
      highlight = true,
      numberOfMonths = 1,
      showDropdowns = true,
      yearRange,
      renderDay,
      renderHeader,
      renderWeekday,
      renderFooter,
      button,
      ...config
    },
    ref,
  ) => {
    const currentYear = new Date().getFullYear()

    return (
      <CalendarPrimitive.Root
        {...config}
        adapter={adapter}
        className={cn(
          'group/calendar w-fit rounded-md bg-background in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent p-3 [--gentleduck-calendar-cell:--spacing(8)]',
          'has-[[data-slot=calendar-grid][data-invalid]]:border-destructive dark:has-[[data-slot=calendar-grid][data-invalid]]:border-destructive/50',
          className,
        )}
        locale={{ locale, weekStartDay, weekdayFormat: weekdayFormat ?? shortenedWeekdays(locale) }}
        mode={mode}
        numberOfMonths={numberOfMonths}
        onSelect={onSelect ? (value) => callCalendarSelectHandler(mode, onSelect, value) : undefined}
        ref={ref}>
        <div className="relative flex flex-col gap-4">
          <CalendarHeader
            adapter={adapter}
            button={button}
            buttonVariant={buttonVariant}
            highlight={highlight}
            locale={locale}
            renderHeader={renderHeader}
            showDropdowns={showDropdowns}
            yearRange={yearRange ?? { from: currentYear - 100, to: currentYear + 10 }}
          />
          <CalendarPrimitive.Viewport className={VIEWPORT}>
            {highlight && <CalendarPrimitive.Highlight className={HIGHLIGHT} />}
            {/* By the room it is given where something above it is a container, as a docs preview is, else by the window. */}
            <div className="flex @min-[31rem]:flex-row @max-[31rem]:flex-col flex-col gap-4 md:flex-row">
              {Array.from({ length: numberOfMonths }, (_, month) => {
                const grid = (
                  <CalendarPrimitive.Grid
                    className={GRID}
                    month={month}
                    renderWeekday={renderWeekday ?? (weekdayFormat ? undefined : shortenWeekday(locale))}>
                    {(day) => (
                      <CalendarDay
                        adapter={adapter}
                        button={config.readOnly ? undefined : button}
                        day={day}
                        hover={!highlight && !config.readOnly}
                        locale={locale}
                        renderDay={renderDay}
                      />
                    )}
                  </CalendarPrimitive.Grid>
                )
                return numberOfMonths > 1 && !renderHeader ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: each grid is the month at its place
                  <div className="flex flex-col gap-4" key={month}>
                    <CalendarCaption adapter={adapter} locale={locale} month={month} />
                    {grid}
                  </div>
                ) : (
                  // biome-ignore lint/suspicious/noArrayIndexKey: each grid is the month at its place
                  <React.Fragment key={month}>{grid}</React.Fragment>
                )
              })}
            </div>
          </CalendarPrimitive.Viewport>
          {renderFooter && <CalendarFooter render={renderFooter} />}
        </div>
      </CalendarPrimitive.Root>
    )
  },
)
CalendarFrame.displayName = 'CalendarFrame'

function CalendarFooter({ render }: ICalendarFooterProps) {
  return render(CalendarPrimitive.useCalendarContext('CalendarFooter', undefined).state.months)
}

const Calendar = React.forwardRef<HTMLDivElement, ICalendarProps>((props, ref) => (
  <CalendarFrame {...props} ref={ref} />
))
Calendar.displayName = 'Calendar'

export { Calendar, CalendarFrame }
