import type { Selection, UseCalendar } from '@gentleduck/calendar'
import { getLocaleDirection, useCalendar } from '@gentleduck/calendar'
import * as React from 'react'
import { useDirection } from '../direction'
import { createContextScope } from '../libs/create-context'
import { Primitive } from '../primitive-elements'
import type { ICalendar } from './calendar.types'

const CALENDAR_NAME = 'Calendar'

export const [createCalendarContext, createCalendarScope] = createContextScope(CALENDAR_NAME)

export const [CalendarProvider, useCalendarContext] = createCalendarContext<ICalendar.IContext>(CALENDAR_NAME)

const Calendar = React.forwardRef<HTMLDivElement, ICalendar.IRootProps>(
  (props: ICalendar.IScoped<ICalendar.IRootProps>, forwardedRef) => {
    const {
      __scopeCalendar,
      adapter,
      mode,
      locale,
      dir,
      month,
      defaultMonth,
      selected,
      defaultSelected,
      onSelect,
      onMonthChange,
      onDismiss,
      numberOfMonths,
      showOutsideDays,
      fixedWeeks,
      disabled,
      fromDate,
      toDate,
      unavailable,
      minDays,
      maxDays,
      readOnly,
      invalid,
      pageBehavior,
      showWeekNumber = false,
      children,
      ...divProps
    } = props

    // A locale's own direction wins over the page's, since every name in the calendar is written in it.
    const direction = useDirection(
      dir === 'ltr' || dir === 'rtl' ? dir : (locale?.direction ?? getLocaleDirection(locale?.locale)),
    )
    const resolvedLocale = { ...locale, direction }
    const config: UseCalendar.IUseCalendarConfig<Date, Selection.SelectionMode> = {
      adapter,
      mode,
      locale: resolvedLocale,
      month,
      defaultMonth,
      selected,
      defaultSelected,
      onSelect,
      onMonthChange,
      onDismiss,
      numberOfMonths,
      showOutsideDays,
      fixedWeeks,
      disabled,
      fromDate,
      toDate,
      unavailable,
      minDays,
      maxDays,
      readOnly,
      invalid,
      pageBehavior,
    }

    const calendar = useCalendar(config)

    return (
      <CalendarProvider
        scope={__scopeCalendar}
        {...calendar}
        adapter={adapter}
        locale={resolvedLocale}
        readOnly={readOnly ?? false}
        showWeekNumber={showWeekNumber}>
        <Primitive.div
          role="application"
          aria-label="Calendar"
          data-slot="calendar"
          data-view={calendar.state.viewMode}
          dir={direction}
          // Its names are in the locale's language, and CSS lowered for older browsers reads the direction off `lang`.
          lang={locale?.locale}
          {...divProps}
          ref={forwardedRef}>
          {children}
          <calendar.announcer.AnnouncerPortal />
        </Primitive.div>
      </CalendarProvider>
    )
  },
)

Calendar.displayName = CALENDAR_NAME

export { Calendar }
