import type { Adapter, Grid, Selection } from '@gentleduck/calendar'
import type { IDirection } from '@gentleduck/primitives/direction'
import type * as React from 'react'
import type { Button, ButtonProps } from '../button'

export interface ICalendarHeaderContext {
  /** The current displayed month Date. */
  month: Date
  /** Formatted title string (e.g. "March 2026"). */
  title: string
  /** Resolved text direction. */
  direction: 'ltr' | 'rtl'
  /** Navigate to the previous month. */
  goToPrevMonth: () => void
  /** Navigate to the next month. */
  goToNextMonth: () => void
  /** Whether previous navigation is disabled. */
  isPrevDisabled: boolean
  /** Whether next navigation is disabled. */
  isNextDisabled: boolean
}

/** A button a part is drawn as in place of its own, as MotionCalendar's tap-scaled one. */
export type ICalendarButton = React.ForwardRefExoticComponent<
  React.ButtonHTMLAttributes<HTMLButtonElement> & React.RefAttributes<HTMLButtonElement>
>

export interface ICalendarHeaderProps {
  adapter: Adapter.IDateAdapter<Date>
  locale?: string
  buttonVariant: ButtonProps['variant']
  showDropdowns: boolean
  /** Whether the month and year lists slide a highlight, as the days do; off, each entry draws its own hover. */
  highlight: boolean
  yearRange: { from: number; to: number }
  renderHeader?: ICalendarProps.IBase['renderHeader']
  button?: ICalendarButton
}

export interface ICalendarDayCellProps {
  adapter: Adapter.IDateAdapter<Date>
  day: Grid.ICalendarDay<Date>
  /** Whether the day draws its own hover: the sliding highlight is off, and a press can pick it. */
  hover: boolean
  locale?: string
  button?: ICalendarButton
  renderDay?: ICalendarProps.IBase['renderDay']
}

export type ICalendarFrameProps = ICalendarProps & { button?: ICalendarButton }

export interface ICalendarFooterProps {
  render: NonNullable<ICalendarProps.IBase['renderFooter']>
}

export type ICalendarSelectionValue<TMode extends Selection.SelectionMode = Selection.SelectionMode> =
  Selection.CalendarValue<Date, TMode>

export type ICalendarProps =
  | ICalendarProps.ISingle
  | ICalendarProps.IRange
  | ICalendarProps.IMulti
  | ICalendarProps.IMultiRange

export namespace ICalendarProps {
  export interface IBase {
    className?: string
    /**
     * Date adapter for alternative calendar systems (Islamic, Persian, etc.).
     * Default uses `NativeAdapter` (Gregorian).
     */
    adapter?: Adapter.IDateAdapter<Date>
    /** Variant style for navigation buttons. Default `'ghost'`. */
    buttonVariant?: React.ComponentProps<typeof Button>['variant']
    /** Dates that cannot be selected. */
    disabled?: Date[] | ((date: Date) => boolean)
    /** Default month to display (uncontrolled). */
    defaultMonth?: Date
    /** Controlled month. */
    month?: Date
    /** Called when the displayed month changes. */
    onMonthChange?: (month: Date) => void
    /** Show days from adjacent months. Default `true`. */
    showOutsideDays?: boolean
    /** Always show 6 weeks. Default `false`. */
    fixedWeeks?: boolean
    /** How many months to show side by side. Default `1`. */
    numberOfMonths?: number
    /** BCP 47 locale tag (e.g. `'ar-SA'`). */
    locale?: string
    /**
     * How the weekday headings are written. Default `'short'`, or `'narrow'` for Arabic, Persian, Hebrew and Urdu,
     * whose short names are the whole word.
     */
    weekdayFormat?: 'long' | 'short' | 'narrow'
    /** A highlight that slides to the day the pointer or the keyboard is on, as Select's does. Default `true`. */
    highlight?: boolean
    /** Text direction. */
    dir?: IDirection.Kind
    /** Earliest selectable date. */
    fromDate?: Date
    /** Latest selectable date. */
    toDate?: Date
    /** Called when the user presses Escape. */
    onDismiss?: () => void
    /** First day of the week, 0 for Sunday. Defaults to the locale's first day, or Sunday with no locale. */
    weekStartDay?: Adapter.WeekStartDay
    /** Starts each week with its ISO week number. Default `false`. */
    showWeekNumber?: boolean
    /**
     * With several months shown, whether the nav buttons and PageUp/PageDown move one month (`'single'`)
     * or the whole view (`'visible'`). Default `'single'`.
     */
    pageBehavior?: 'single' | 'visible'
    /** Dates that stay focusable but cannot be picked, such as booked days. A range cannot span one, so while one is open the days past the nearest fade. */
    unavailable?: Date[] | ((date: Date) => boolean)
    /** Keeps the selection as it is, while the keys still move focus. */
    readOnly?: boolean
    /** Marks the selection invalid. A selection holding a day that cannot be picked is invalid without it. */
    invalid?: boolean
    /** The id of what describes the calendar, such as the message saying why its selection is invalid. */
    'aria-describedby'?: string
    /**
     * Show month and year dropdowns in the header.
     * Default `true`. Set to `false` for a minimal caption.
     */
    showDropdowns?: boolean
    /**
     * Range of years to show in the year dropdown.
     * Default `{ from: currentYear - 100, to: currentYear + 10 }`.
     */
    yearRange?: { from: number; to: number }
    /**
     * Custom render function for day cells.
     * Receives the day object and the default rendered children (the date number).
     * Return a ReactNode to replace or wrap the default content.
     *
     * @example
     * ```tsx
     * renderDay={(day, children) => (
     *   <>
     *     {children}
     *     {hasEvents(day.date) && <span className="size-1 rounded-full bg-primary" />}
     *   </>
     * )}
     * ```
     */
    renderDay?: (day: Grid.ICalendarDay<Date>, children: React.ReactNode) => React.ReactNode
    /**
     * Custom render function for the navigation header.
     * Receives header context with month info and navigation controls.
     * Return a ReactNode to replace the default header entirely.
     *
     * @example
     * ```tsx
     * renderHeader={({ title, goToPrevMonth, goToNextMonth }) => (
     *   <div className="flex items-center justify-between">
     *     <button onClick={goToPrevMonth}><-</button>
     *     <span>{title}</span>
     *     <button onClick={goToNextMonth}>-></button>
     *   </div>
     * )}
     * ```
     */
    renderHeader?: (context: ICalendarHeaderContext) => React.ReactNode
    /**
     * Custom render function for weekday column headers.
     * Receives the weekday abbreviation (e.g. "Sun") and its index (0-6).
     * Return a ReactNode to replace the default weekday label.
     *
     * @example
     * ```tsx
     * renderWeekday={(day, index) => (
     *   <span className={index === 0 || index === 6 ? 'text-red-500' : ''}>
     *     {day}
     *   </span>
     * )}
     * ```
     */
    renderWeekday?: (day: string, index: number) => React.ReactNode
    /**
     * Render content below the calendar grid.
     * Receives the current months array for context.
     *
     * @example
     * ```tsx
     * renderFooter={(months) => (
     *   <div className="mt-2 text-xs text-muted-foreground">
     *     Selected: {selected?.toLocaleDateString()}
     *   </div>
     * )}
     * ```
     */
    renderFooter?: (months: Grid.ICalendarMonth<Date>[]) => React.ReactNode
  }

  export interface ISingle extends IBase {
    /** Selection mode. Default `'single'`. */
    mode?: 'single'
    /** Controlled selection value. */
    selected?: ICalendarSelectionValue<'single'>
    /** Called when the selection changes. */
    onSelect?: (value: ICalendarSelectionValue<'single'>) => void
  }

  export interface IRange extends IBase {
    /** Selection mode. */
    mode: 'range'
    /** Controlled selection value. */
    selected?: ICalendarSelectionValue<'range'>
    /** Called when the selection changes. */
    onSelect?: (value: ICalendarSelectionValue<'range'>) => void
    /** Fewest days a range may span, ends included. While one is open, the days closing it shorter are out of reach. */
    minDays?: number
    /** Most days a range may span, ends included. The days a press would close it longer on are out of reach. */
    maxDays?: number
  }

  export interface IMulti extends IBase {
    /** Selection mode. */
    mode: 'multi'
    /** Controlled selection value. */
    selected?: ICalendarSelectionValue<'multi'>
    /** Called when the selection changes. */
    onSelect?: (value: ICalendarSelectionValue<'multi'>) => void
    /** Most days that can be picked. Once it holds them, the rest are out of reach until one is dropped. */
    maxDays?: number
  }

  export interface IMultiRange extends IBase {
    /** Selection mode. */
    mode: 'multi-range'
    /** Controlled selection value. */
    selected?: ICalendarSelectionValue<'multi-range'>
    /** Called when the selection changes. */
    onSelect?: (value: ICalendarSelectionValue<'multi-range'>) => void
    /** Fewest days a range may span, ends included. While one is open, the days closing it shorter are out of reach. */
    minDays?: number
    /** Most days a range may span, ends included, joined ranges counted as one. */
    maxDays?: number
  }
}
