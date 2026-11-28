'use client'

import { cn } from '@gentleduck/libs/cn'
import * as CalendarPrimitive from '@gentleduck/primitives/calendar'
import { formatDayNumber, toISODate } from './calendar.libs'
import type { ICalendarDayCellProps } from './calendar.types'

/**
 * A range reads as one band on the accent, ends included: square where it runs on, rounded where it ends or a row
 * breaks it. A picked day is a fill over the band, drawn by `::before`, taking the day's shape once it is in, so as a
 * band joins or splits beneath, its ends grow in, or round off and sink into it, on the highlight's curve. Picked days
 * side by side join the same way. The number turns at 50ms, when the fill is halfway in, so it never sits grey on grey.
 * A day out of reach inside a band fades only its number, so a preview's band runs on through a day too near its start.
 */
const DAY = cn(
  'relative isolate flex size-(--gentleduck-calendar-cell) select-none items-center justify-center rounded-md p-0 font-normal text-sm tabular-nums leading-none outline-hidden',
  'transition-[background-color,color] delay-[0s,50ms] duration-[150ms,0s] ease-(--gentleduck-motion-ease) motion-reduce:transition-none',
  'before:absolute before:inset-0 before:-z-10 before:scale-80 before:rounded-md before:bg-primary before:opacity-0 before:transition-[opacity,scale,border-radius] before:duration-150 before:ease-(--gentleduck-motion-ease) motion-reduce:before:transition-none',
  'focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring',
  'data-today:font-semibold data-outside-month:text-muted-foreground',
  'in-data-readonly:not-data-selected:not-data-range-middle:text-muted-foreground',
  'data-selected:text-primary-foreground data-selected:before:scale-100 data-selected:before:rounded-[inherit] data-selected:before:opacity-100',
  'data-range-end:not-data-range-start:rounded-s-none data-range-start:not-data-range-end:rounded-e-none',
  'data-selected:[&:has(+[data-selected])]:rounded-e-none data-selected:[[data-selected]+&]:rounded-s-none',
  'data-range-end:bg-accent data-range-start:bg-accent',
  'data-range-middle:rounded-none data-range-middle:bg-accent data-range-middle:text-accent-foreground',
  '[&[data-range-middle]:first-of-type]:rounded-s-md [&[data-range-middle]:last-of-type]:rounded-e-md',
  'data-unavailable:text-muted-foreground data-unavailable:line-through',
  'aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:opacity-50 data-hidden:invisible',
  'data-out-of-reach:data-range-middle:text-muted-foreground/50 data-out-of-reach:data-range-middle:opacity-100',
  'data-invalid:data-range-middle:bg-destructive/15 data-invalid:data-range-middle:text-destructive data-invalid:data-selected:before:bg-destructive',
  'forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:before:bg-[Highlight]',
)

export function CalendarDay({ day, adapter, locale, hover, button: Button, renderDay }: ICalendarDayCellProps) {
  const number = formatDayNumber(adapter.getDate(day.date), locale)
  const content = renderDay ? renderDay(day, number) : number
  const className = cn(DAY, hover && 'not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground')

  return Button ? (
    <CalendarPrimitive.Day asChild className={className} data-day={toISODate(day.date)} day={day}>
      <Button>{content}</Button>
    </CalendarPrimitive.Day>
  ) : (
    <CalendarPrimitive.Day className={className} data-day={toISODate(day.date)} day={day}>
      {content}
    </CalendarPrimitive.Day>
  )
}
