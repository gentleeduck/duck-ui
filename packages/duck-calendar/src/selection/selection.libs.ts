import type { Adapter } from '../adapter'
import type { Selection } from './selection.types'

/**
 * Returns `true` when `date` should be non-interactive.
 *
 * Checks in order:
 * 1. Predicate / array from `constraints.disabled`
 * 2. Before `constraints.fromDate`
 * 3. After `constraints.toDate`
 */
export function isDateDisabled<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  date: TDate,
  constraints: Selection.ISelectionConstraints<TDate>,
): boolean {
  const { disabled, fromDate, toDate } = constraints

  if (matches(adapter, date, disabled)) return true
  if (fromDate && adapter.isBefore(date, fromDate)) return true
  if (toDate && adapter.isAfter(date, toDate)) return true

  return false
}

/** Returns `true` when `date` stays focusable but cannot be picked. */
export function isDateUnavailable<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  date: TDate,
  constraints: Selection.ISelectionConstraints<TDate>,
): boolean {
  return matches(adapter, date, constraints.unavailable)
}

/** The first unavailable day met walking from `from` to `to`, both included, or `null`. */
export function findUnavailableDay<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  from: TDate,
  to: TDate,
  constraints: Selection.ISelectionConstraints<TDate>,
): TDate | null {
  const { unavailable } = constraints
  if (!unavailable) return null
  const forward = !adapter.isBefore(to, from)
  if (typeof unavailable === 'function') {
    for (let day = from; ; day = adapter.addDays(day, forward ? 1 : -1)) {
      if (unavailable(day)) return day
      if (adapter.isSameDay(day, to)) return null
    }
  }
  // A list is searched rather than walked, which a range left open years back would take thousands of steps for.
  const [start, end] = forward ? [from, to] : [to, from]
  let nearest: TDate | null = null
  for (const day of unavailable) {
    const within =
      adapter.isSameDay(day, start) ||
      adapter.isSameDay(day, end) ||
      (adapter.isAfter(day, start) && adapter.isBefore(day, end))
    if (within && (nearest === null || adapter.isBefore(day, nearest) === forward)) nearest = day
  }
  return nearest
}

/** The range waiting for its end, if one is. */
export function openRange<TDate, M extends Selection.SelectionMode>(
  mode: M,
  value: Selection.CalendarValue<TDate, M>,
): Selection.DateRange<TDate> | undefined {
  const ranges = (
    mode === 'range' ? [value] : mode === 'multi-range' ? value : []
  ) as (Selection.DateRange<TDate> | null)[]
  return ranges.filter((range) => range !== null && range.to === null).at(-1) ?? undefined
}

export function daysBetween<TDate>(adapter: Adapter.IDateAdapter<TDate>, from: TDate, to: TDate): number {
  return Math.round((adapter.toDate(to).getTime() - adapter.toDate(from).getTime()) / 86_400_000)
}

/** Whether every closed range spans `minDays` to `maxDays` days, ends included, and `multi` holds at most `maxDays`. */
export function fitsSize<TDate, M extends Selection.SelectionMode>(
  adapter: Adapter.IDateAdapter<TDate>,
  mode: M,
  value: Selection.CalendarValue<TDate, M>,
  { minDays = 1, maxDays = Number.POSITIVE_INFINITY }: Selection.ISelectionConstraints<TDate>,
): boolean {
  if (mode === 'single' || value === null) return true
  if (mode === 'multi') return (value as TDate[]).length <= maxDays
  const ranges = (mode === 'range' ? [value] : value) as Selection.DateRange<TDate>[]
  return ranges.every(({ from, to }) => {
    if (to === null) return true
    const days = Math.abs(daysBetween(adapter, from, to)) + 1
    return days >= minDays && days <= maxDays
  })
}

/**
 * Returns `true` when the selection holds a day that cannot be picked, a range spanning an unavailable one, or more or
 * fewer days than `minDays` and `maxDays` allow.
 */
export function isSelectionInvalid<TDate, M extends Selection.SelectionMode>(
  adapter: Adapter.IDateAdapter<TDate>,
  mode: M,
  value: Selection.CalendarValue<TDate, M>,
  constraints: Selection.ISelectionConstraints<TDate>,
): boolean {
  if (value === null) return false
  if (!fitsSize(adapter, mode, value, constraints)) return true
  const unpickable = (from: TDate, to: TDate) =>
    isDateDisabled(adapter, from, constraints) ||
    isDateDisabled(adapter, to, constraints) ||
    findUnavailableDay(adapter, from, to, constraints) !== null
  switch (mode) {
    case 'single':
      return unpickable(value as TDate, value as TDate)
    case 'multi':
      return (value as TDate[]).some((date) => unpickable(date, date))
    default: {
      const ranges = (mode === 'range' ? [value] : value) as Selection.DateRange<TDate>[]
      return ranges.some((range) => unpickable(range.from, range.to ?? range.from))
    }
  }
}

function matches<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  date: TDate,
  matcher: TDate[] | ((date: TDate) => boolean) | undefined,
): boolean {
  if (!matcher) return false
  return typeof matcher === 'function' ? matcher(date) : matcher.some((d) => adapter.isSameDay(d, date))
}

/**
 * Returns `true` when `date` falls inside `range` (inclusive on both ends).
 * Returns `false` when `range.to` is null (range is still being selected).
 */
export function isInRange<TDate>(
  adapter: Adapter.IDateAdapter<TDate>,
  date: TDate,
  range: Selection.DateRange<TDate>,
): boolean {
  if (range.to === null) return false

  const { from, to } = range

  // normalise so from is always the earlier end
  const [start, end] = adapter.isBefore(from, to) ? [from, to] : [to, from]

  return (
    (adapter.isSameDay(date, start) || adapter.isAfter(date, start)) &&
    (adapter.isSameDay(date, end) || adapter.isBefore(date, end))
  )
}
