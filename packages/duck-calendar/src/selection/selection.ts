import type { Adapter } from '../adapter'
import type { Grid } from '../grid'
import {
  daysBetween,
  findUnavailableDay,
  fitsSize,
  isDateDisabled,
  isDateUnavailable,
  isInRange,
  openRange,
} from './selection.libs'
import type { Selection } from './selection.types'

type CompletedRange<TDate> = { from: TDate; to: TDate }

/**
 * Compute the next selection state when a day is clicked.
 * - **single**: click selects, click same deselects (returns null)
 * - **range**: 1st click = from, 2nd = to (auto-swap if before from), 3rd = reset
 * - **multi**: toggles the day in/out of the array
 * - **multi-range**: see `selectMultiRange`
 */
export function selectDay<TDate, M extends Selection.SelectionMode>(
  adapter: Adapter.IDateAdapter<TDate>,
  mode: M,
  currentValue: Selection.CalendarValue<TDate, M>,
  clickedDay: TDate,
  options?: { shiftKey?: boolean },
): Selection.CalendarValue<TDate, M> {
  switch (mode) {
    case 'single':
      return selectSingle(adapter, currentValue as TDate | null, clickedDay) as Selection.CalendarValue<TDate, M>
    case 'range':
      return selectRange(
        adapter,
        currentValue as Selection.DateRange<TDate> | null,
        clickedDay,
      ) as Selection.CalendarValue<TDate, M>
    case 'multi':
      return selectMulti(adapter, currentValue as TDate[], clickedDay) as Selection.CalendarValue<TDate, M>
    case 'multi-range':
      return selectMultiRange(
        adapter,
        currentValue as Selection.DateRange<TDate>[],
        clickedDay,
        options?.shiftKey,
      ) as Selection.CalendarValue<TDate, M>
  }
}

function selectSingle<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  current: TDate | null,
  clicked: TDate,
): TDate | null {
  if (current !== null && adapter.isSameDay(current, clicked)) return null
  return clicked
}

function selectRange<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  current: Selection.DateRange<TDate> | null,
  clicked: TDate,
): Selection.DateRange<TDate> | null {
  if (current === null) {
    return { from: clicked, to: null }
  }

  // Click the start cell again while no end is set  -  deselect
  if (current.to === null && adapter.isSameDay(clicked, current.from)) {
    return null
  }

  if (current.to !== null) {
    return { from: clicked, to: null }
  }

  if (adapter.isBefore(clicked, current.from)) {
    return { from: clicked, to: current.from }
  }

  return { from: current.from, to: clicked }
}

function selectMulti<TDate>(adapter: Adapter.IDateAdapter<TDate>, current: TDate[], clicked: TDate): TDate[] {
  const exists = current.some((d) => adapter.isSameDay(d, clicked))
  if (exists) return current.filter((d) => !adapter.isSameDay(d, clicked))
  return [...current, clicked]
}

/**
 * Multi-range: accumulates completed ranges in an array.
 * The last entry may have `to: null` (in-progress). Once a range is completed,
 * clicking again starts a new range. Clicking a range-start of the in-progress
 * range cancels it.
 */
/**
 * With no range open, a press outside every range opens one there, or joins the day on when it touches a range, so a
 * one-day gap fills into one range. A press on a range's end reopens it from its other end so the next press moves that
 * end, and a press inside a range pulls its nearer end in to the day. With one open, another
 * day closes it and the day it opened on cancels it, so pressing a range's two ends in turn clears it. Shift takes one
 * day out of a range, or puts one in joined with its neighbours, and leaves an open range open.
 */
function selectMultiRange<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  current: Selection.DateRange<TDate>[],
  clicked: TDate,
  shiftKey?: boolean,
): Selection.DateRange<TDate>[] {
  const ranges = joinRanges(
    adapter,
    current.filter((range): range is CompletedRange<TDate> => range.to !== null),
  )
  const open = current.filter((range) => range.to === null).at(-1)
  const index = ranges.findIndex((range) => isInRange(adapter, clicked, range))
  const range = ranges[index]
  const others = ranges.filter((_, at) => at !== index)

  if (shiftKey) {
    if (open && adapter.isSameDay(clicked, open.from)) return ranges
    const next = joinRanges(
      adapter,
      range ? [...others, ...withoutDay(adapter, range, clicked)] : [...ranges, { from: clicked, to: clicked }],
    )
    return open ? [...next, open] : next
  }

  if (open) {
    if (adapter.isSameDay(clicked, open.from)) return ranges
    const closed = adapter.isBefore(clicked, open.from)
      ? { from: clicked, to: open.from }
      : { from: open.from, to: clicked }
    return joinRanges(adapter, [...ranges, closed])
  }

  if (range === undefined) {
    const touches = ranges.some(
      (other) =>
        adapter.isSameDay(adapter.addDays(other.to, 1), clicked) ||
        adapter.isSameDay(adapter.addDays(clicked, 1), other.from),
    )
    return touches
      ? joinRanges(adapter, [...ranges, { from: clicked, to: clicked }])
      : [...ranges, { from: clicked, to: null }]
  }
  if (adapter.isSameDay(clicked, range.to)) return [...others, { from: range.from, to: null }]
  if (adapter.isSameDay(clicked, range.from)) return [...others, { from: range.to, to: null }]
  const pulled =
    daysBetween(adapter, range.from, clicked) < daysBetween(adapter, clicked, range.to)
      ? { from: clicked, to: range.to }
      : { from: range.from, to: clicked }
  return joinRanges(adapter, [...others, pulled])
}

/**
 * What a press on `date` does: the value it makes, or the day that refuses it. A day that cannot be picked refuses
 * itself, a range closed across an unavailable day is refused by that day, and a press breaking `minDays` or `maxDays`
 * by the day pressed. A value given already breaking them refuses nothing for its size, so it can be mended.
 */
export function trySelectDay<TDate, M extends Selection.SelectionMode>(
  adapter: Adapter.IDateAdapter<TDate>,
  mode: M,
  value: Selection.CalendarValue<TDate, M>,
  date: TDate,
  constraints: Selection.ISelectionConstraints<TDate>,
  options?: { shiftKey?: boolean },
): { value: Selection.CalendarValue<TDate, M> } | { refusedBy: TDate } {
  if (isDateDisabled(adapter, date, constraints) || isDateUnavailable(adapter, date, constraints)) {
    return { refusedBy: date }
  }
  const open = openRange(mode, value)
  // A multi-range Shift-click closes nothing, so only a press closing a range is checked for a booked day on the way.
  if (open && !(options?.shiftKey && mode === 'multi-range')) {
    const blocked = findUnavailableDay(adapter, open.from, date, constraints)
    if (blocked !== null) return { refusedBy: blocked }
  }
  const next = selectDay(adapter, mode, value, date, options)
  if (!fitsSize(adapter, mode, next, constraints) && fitsSize(adapter, mode, value, constraints)) {
    return { refusedBy: date }
  }
  return { value: next }
}

/** What is left of a range once one of its days is taken out: the days either side of it, if any. */
function withoutDay<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  range: CompletedRange<TDate>,
  day: TDate,
): CompletedRange<TDate>[] {
  return [
    ...(adapter.isSameDay(day, range.from) ? [] : [{ from: range.from, to: adapter.addDays(day, -1) }]),
    ...(adapter.isSameDay(day, range.to) ? [] : [{ from: adapter.addDays(day, 1), to: range.to }]),
  ]
}

/** The ranges in order, those that overlap or touch joined into one. */
function joinRanges<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  ranges: CompletedRange<TDate>[],
): CompletedRange<TDate>[] {
  const sorted = [...ranges].sort((a, b) =>
    adapter.isBefore(a.from, b.from) ? -1 : adapter.isAfter(a.from, b.from) ? 1 : 0,
  )
  const joined: CompletedRange<TDate>[] = []
  for (const range of sorted) {
    const previous = joined.at(-1)
    if (previous && !adapter.isAfter(range.from, adapter.addDays(previous.to, 1))) {
      joined[joined.length - 1] = {
        from: previous.from,
        to: adapter.isAfter(range.to, previous.to) ? range.to : previous.to,
      }
    } else {
      joined.push(range)
    }
  }
  return joined
}

/**
 * Decorate a grid with selection, disabled, and range flags.
 * Takes the raw output of `buildCalendarMonth()` and fills in
 * `isSelected`, `isDisabled`, `isRangeStart`, `isRangeEnd`, `isRangeMiddle`, `isPreview` and `isOutOfReach`.
 * With a `preview`, the value a press would make, the range flags draw it instead.
 * Returns a new array  -  never mutates the input.
 */
export function applySelection<TDate, M extends Selection.SelectionMode>(
  weeks: Grid.ICalendarWeek<TDate>[],
  adapter: Adapter.IDateAdapter<TDate>,
  mode: M,
  selected: Selection.CalendarValue<TDate, M>,
  constraints: Selection.ISelectionConstraints<TDate> = {},
  preview?: Selection.CalendarValue<TDate, M>,
): Grid.ICalendarWeek<TDate>[] {
  const sized =
    (constraints.minDays !== undefined || constraints.maxDays !== undefined) &&
    fitsSize(adapter, mode, selected, constraints)
  const open = openRange(mode, selected)
  const first = weeks[0]?.days[0]?.date
  const last = weeks.at(-1)?.days.at(-1)?.date
  const [before, after] =
    open && first !== undefined && last !== undefined
      ? [
          adapter.isAfter(open.from, first) ? findUnavailableDay(adapter, open.from, first, constraints) : null,
          adapter.isBefore(open.from, last) ? findUnavailableDay(adapter, open.from, last, constraints) : null,
        ]
      : [null, null]
  return weeks.map((week) => ({
    ...week,
    days: week.days.map((day) => {
      const isDisabled = day.isDisabled || isDateDisabled(adapter, day.date, constraints)
      const isUnavailable = isDateUnavailable(adapter, day.date, constraints)
      const flags = resolveSelectionFlags(adapter, mode, selected, day.date)
      const shown = preview === undefined ? flags : resolveSelectionFlags(adapter, mode, preview, day.date)
      return {
        ...day,
        isDisabled,
        isUnavailable,
        ...shown,
        isSelected: flags.isSelected,
        isPreview: (shown.isSelected || shown.isRangeMiddle) && !flags.isSelected && !flags.isRangeMiddle,
        isOutOfReach:
          !isDisabled &&
          !isUnavailable &&
          ((before !== null && adapter.isBefore(day.date, before)) ||
            (after !== null && adapter.isAfter(day.date, after)) ||
            (sized && !fitsSize(adapter, mode, selectDay(adapter, mode, selected, day.date), constraints))),
      }
    }),
  }))
}

const UNSELECTED = Object.freeze({
  isSelected: false,
  isRangeStart: false,
  isRangeEnd: false,
  isRangeMiddle: false,
})

function resolveSelectionFlags<TDate, M extends Selection.SelectionMode>(
  adapter: Adapter.IDateAdapter<TDate>,
  mode: M,
  selected: Selection.CalendarValue<TDate, M>,
  date: TDate,
): Pick<Grid.ICalendarDay<TDate>, 'isSelected' | 'isRangeStart' | 'isRangeEnd' | 'isRangeMiddle'> {
  switch (mode) {
    case 'single': {
      const value = selected as TDate | null
      if (value === null || !adapter.isSameDay(date, value)) return UNSELECTED
      return { isSelected: true, isRangeStart: false, isRangeEnd: false, isRangeMiddle: false }
    }

    case 'range': {
      const value = selected as Selection.DateRange<TDate> | null
      if (value === null) return UNSELECTED

      const { from, to } = value
      const isStart = adapter.isSameDay(date, from)
      const isEnd = to !== null && adapter.isSameDay(date, to)
      const isMid = to !== null && isInRange(adapter, date, value) && !isStart && !isEnd

      if (!isStart && !isEnd && !isMid) return UNSELECTED

      return {
        isSelected: isStart || isEnd,
        isRangeStart: isStart,
        isRangeEnd: isEnd,
        isRangeMiddle: isMid,
      }
    }

    case 'multi': {
      const value = selected as TDate[]
      if (!value.some((d) => adapter.isSameDay(d, date))) return UNSELECTED
      return { isSelected: true, isRangeStart: false, isRangeEnd: false, isRangeMiddle: false }
    }

    case 'multi-range': {
      const ranges = selected as Selection.DateRange<TDate>[]
      for (const range of ranges) {
        const isStart = adapter.isSameDay(date, range.from)
        const isEnd = range.to !== null && adapter.isSameDay(date, range.to)
        const isMid = range.to !== null && isInRange(adapter, date, range) && !isStart && !isEnd

        if (isStart || isEnd || isMid) {
          return {
            isSelected: isStart || isEnd,
            isRangeStart: isStart,
            isRangeEnd: isEnd,
            isRangeMiddle: isMid,
          }
        }
      }
      return UNSELECTED
    }
  }
}
