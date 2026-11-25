# Calendar

The calendar grid over the `@gentleduck/calendar` engine.

It moves between months as `NavigationMenu` moves between its contents: the grid keeps the month leaving, inert,
until its exit animation ends, and marks each with `data-motion`, while `Calendar.Viewport` writes the size of what
it shows so the calendar can resize smoothly. `Calendar.Highlight` is the shared `Highlight` over the days. Both reuse
what the navigation menu already has: `Presence`, the `useResizeObserver` hook and the `from-*` and `to-*` rule.

| Part | Where |
|---|---|
| Primitive | `@gentleduck/primitives/calendar` |
| API docs | [`duck-primitives/api/calendar.mdx`](../../../../apps/duck/content/docs/duck-primitives/api/calendar.mdx) |
| Styled component | [`registry-ui/src/calendar`](../../../registry-ui/src/calendar) |
| Styled docs | [`duck-ui/components/calendar.mdx`](../../../../apps/duck/content/docs/duck-ui/components/calendar.mdx) |

## Benchmarks

<!-- benchmarks -->
Smaller than all 3. Faster in all 9 timed comparisons.

| Measure | gentleduck | React Aria | Ark UI | react-day-picker |
|---|--:|--:|--:|--:|
| Size, gzipped bytes | 13,202 | 37,759 (0.35x) | 44,308 (0.30x) | 20,518 (0.64x) |
| Mount x100, ms | 44.1 | 229 (0.19x) | 87.1 (0.51x) | 89.1 (0.50x) |
| Update x100, ms | 22.2 | 99.3 (0.22x) | 66.1 (0.34x) | 24.7 (0.90x) |
| Unmount x100, ms | 3.65 | 16.3 (0.22x) | 6.43 (0.57x) | 5.18 (0.71x) |

Behind nowhere: smaller and faster than every library here, in every case.

Each cell after gentleduck's is that library's figure, with gentleduck's as a multiple of it in brackets: under 1x is smaller or faster, and bold marks where gentleduck is behind. x100 is a hundred copies at once. A time is the median of the main thread's work in production React on headless Chromium, until the frame that shows the result has painted, including what a library leaves to an effect, a later task or the next frame. Versions: React Aria 1.22.1, Ark UI 5.40.0 and react-day-picker 10.0.1.

gentleduck's figure includes the `NativeAdapter` it needs. Ark UI has no calendar of its own, so it is its DatePicker drawn inline; React Aria and Ark UI are the parts a single-month calendar draws, react-day-picker its whole `DayPicker` with the date-fns it requires.
<!-- /benchmarks -->

## Tests

The stories, styled as duck-ui's calendar, cover a single day, a range across two months paged by both, several
days, bounds with a disabled and an unavailable day, a read-only calendar, a British week starting Monday with
ISO week numbers, the month and year views opened by their triggers, an Arabic calendar right to left, a Persian
month, two ranges, a controlled calendar that reports a page, a pick and Escape, six fixed weeks without the days
either side, an invalid selection, today marked in the current month, days with events drawn through the grid's
render function, a date button opening the calendar in a popover, one day in the Gregorian, Persian, Islamic and
Hebrew calendars, the weekday names short, narrow and long, a range held to three to seven days, and at most three
days picked. The end-to-end suite runs each in Chromium,
Firefox and WebKit.

Each test written for this module was proven by changing the code and watching a test fail. The suites taken from
React Aria and react-day-picker run that library's own cases against this code. Each file's header names its source
and every case left out, and not every case in them was proven that way.

<!-- tests -->
| Suite | Tests | Files |
|---|--:|---|
| Unit | 152 | `calendar-a11y.test.tsx` 16, `calendar.react-aria.test.tsx` 5, `calendar.react-day-picker.test.tsx` 14, `calendar.test.tsx` 117 |
| End to end | 73 | `calendar.e2e.ts` 73 |
| registry-ui | 72 | `calendar.libs.test.ts` 2, `calendar.test.tsx` 70 |
<!-- /tests -->

<!-- behaviour -->
<details>
<summary>225 behaviours, one per test</summary>

**Unit, `calendar-a11y.test.tsx`**

- Calendar a11y  -  axe automated checks
  - days view (single mode) has no axe violations
  - days view (range mode) has no axe violations
  - days view (multi mode) has no axe violations
  - month view has no axe violations
  - days view with week numbers, unavailable days and an invalid selection has no axe violations
  - year view has no axe violations
  - days view with disabled dates has no axe violations
  - days view with selection has no axe violations
- Calendar a11y  -  structural assertions
  - day buttons have aria-label with full date string
  - grid has aria-roledescription="calendar"
  - exactly one tabIndex=0 in the grid (roving tabindex)
  - all other day buttons have tabIndex=-1
  - weekday headers have role="columnheader"
  - nav wrapper has role="group"
  - header has aria-live="polite"
  - announcer div has role="status" and aria-live="polite"

**Unit, `calendar.react-aria.test.tsx`**

- React Aria calendar
  - leaves the selection as it is on Enter over an unavailable day
  - moves on each repeat of an arrow key held down
  - takes no focus when its controlled month changes
  - selects several days in multi mode, and lets a second press take one off
  - disables the days before fromDate and after toDate, and selects none of them

**Unit, `calendar.react-day-picker.test.tsx`**

- react-day-picker keyboard, from the first day of the month
  - shows the month before and focuses its last day on ArrowLeft
  - stays in the month and focuses the day a week on, on ArrowDown
  - shows the month before on ArrowUp, on the day a week back
  - turns a month on PageUp and PageDown, keeping the day
  - turns a year on Shift with PageUp and PageDown, keeping the day
  - goes to the start of the week on Home and its end on End
  - goes to Monday on Home and Sunday on End in a week starting on Monday
- react-day-picker keyboard, from the last day of the month
  - shows the month after and focuses its first day on ArrowRight
  - stays in the month on ArrowUp, on the day a week back
- react-day-picker keyboard, with navigation held to one month
  - keeps the month and focus on the arrow keys out of it
- react-day-picker two months
  - draws a grid for each, and turns both back on a press of the previous button
- react-day-picker range
  - takes a first click as its start and a later one as its end, and starts again on a third
  - takes a click before its start as the new start, the old one becoming its end
- react-day-picker disabled days
  - still marks a selected day as selected while it is disabled, and no other disabled day

**Unit, `calendar.test.tsx`**

- Calendar (root)
  - renders with role="application" and aria-label="Calendar"
  - has data-slot="calendar"
  - has data-view attribute matching the default viewMode ("days")
  - renders children
  - writes the locale's language on the root, and none when it is given no locale
  - writes the locale's direction on the root, so the grid lays out the way its arrow keys move
  - reads its direction from a DirectionProvider, and moves the arrow keys with it
  - takes the locale direction over the provider
  - takes a dir given to it over the provider, for the arrow keys as well as the layout
  - takes its direction from the locale's script over the provider, below a direction it is given
- CalendarHeader
  - renders month/year text by default (March 2026)
  - has data-slot="calendar-header"
  - has aria-live="polite"
  - custom formatMonth prop overrides the title
  - renders children when provided instead of title
  - names the month in the calendar's locale
- CalendarNav
  - renders prev and next buttons by default
  - buttons have data-slot="calendar-nav-button"
  - prev button has aria-label "Go to previous month"
  - next button has aria-label "Go to next month"
  - prev button is disabled when at fromDate boundary
  - next button is disabled when at toDate boundary
  - click prev changes month backward
  - click next changes month forward
  - is a group named as the calendar navigation, so a page with several calendars gains no landmark per calendar
- CalendarPrevButton / CalendarNextButton
  - renders standalone prev button
  - renders standalone next button
  - calls its own onClick and still turns the month
- CalendarViewTrigger
  - opens the view it names, marking itself active while that view shows
  - is a button of its own type that leaves a click it was given a chance to cancel
- CalendarGrid
  - hides a week of only hidden days from a screen reader, since it holds no day to reach
  - leaves a week with any day shown to a screen reader
  - draws no weeks for a month the calendar is not showing
  - marks each new page with the side it comes in from, and the first page with none
  - draws a month that comes into range without a way in, as when more months are shown
  - writes week numbers in the locale's digits
  - starts each week with its ISO week number when asked
  - draws no week numbers by default
  - hands readOnly, invalid, unavailable and pageBehavior to the calendar, not the element
  - has role="grid"
  - has data-slot="calendar-grid"
  - has aria-labelledby pointing to header id
  - draws its weekdays and a day for every day of the shown month
  - marks the selected day on the days it draws
  - draws each day through a function child
  - draws the month it is given when several are shown
  - keeps the content it is given
  - takes the props it is given over the ones the calendar sets
- CalendarWeekdays
  - renders 7 weekday headers
  - keeps all seven headings when narrow names repeat, as S and T do in English
  - has data-slot="calendar-weekdays"
  - weekday cells are &lt;abbr&gt; elements
  - weekday cells have title attribute with the weekday name
  - custom renderWeekday overrides cell content
  - draws the children it is given in place of the weekdays
  - hands renderWeekday the position of each weekday
- CalendarDay
  - numbers its day in the calendar it is shown in, with that locale's digits
  - renders as button with data-slot="calendar-day"
  - has role="gridcell" from getDayProps
  - shows day number as text content
  - has aria-selected when selected
  - has aria-disabled when disabled
  - has aria-current="date" when today
  - has data-outside-month when outside current month
  - click selects the date via onClick
  - takes the props, handlers and children it is given, and still selects
  - moves the tab stop to the day under the mouse
  - draws the range a press on the hovered day would close, its new days a preview and not selected
  - marks out of reach the days a press would close a range too short or too long on
  - marks out of reach, while a range is open, the days past the booked day nearest its start
- CalendarMonthView
  - renders 12 month buttons
  - has data-slot="calendar-month-view"
  - month buttons have data-slot="calendar-month"
  - draws a grid of rows, three months to a row unless told otherwise
  - lays out three columns when the count it is given cannot make a row
  - marks the shown month selected and gives it the one tab stop
  - moves focus with the arrow keys, Home and End, and stops at the edges
  - ends a short last row at its last month
  - moves the tab stop to a month focused another way
  - swaps left and right in a right-to-left calendar
  - turns the year with PageUp and PageDown, keeping focus on the month
  - leaves a key it does not use to the page, focus included
  - draws the children it is given in place of the months, keeping its slot, props and ref
  - current month is marked with data-current
  - click on month changes viewMode to days and updates header
  - names the months in the calendar's locale
  - takes ArrowRight to the month before in a right-to-left calendar
  - takes the arrow keys, PageUp and PageDown from the page
  - tells assistive technology which month is the current one
- CalendarYearView
  - renders year buttons
  - has data-slot="calendar-year-view"
  - year buttons have data-slot="calendar-year"
  - draws a grid of rows of three years, named by the years it holds
  - marks the shown year selected and gives it the one tab stop
  - moves focus with the arrow keys and turns a decade with PageDown
  - draws the children it is given in place of the years, keeping its slot, props and ref
  - current year is marked with data-current
  - click on year changes viewMode to months and updates the month
  - takes ArrowLeft to the next year in a right-to-left calendar
- Calendar integration
  - keeps the shown months in view when the keys move inside them
  - moves the view one month when the keys leave the last month shown
  - moves the view back when the keys leave the first month shown
  - moves the tab stop with the arrow keys from the first day shown
  - full calendar with header, nav, grid, weekdays renders
  - header and grid share the same id for aria-labelledby
  - click next then header renders next month
  - click prev then header renders previous month
  - navigating multiple months updates correctly
  - clicking a day calls onSelect with the selected date
  - month view to day view flow works
  - year view to month view flow works
  - nav buttons are not disabled when no fromDate/toDate constraints
  - prev is disabled at fromDate, next is disabled at toDate
  - passes additional DOM props to Calendar root
  - submits no form it sits in from its buttons
- CalendarViewport
  - writes the size of what it holds onto itself, for a resize in CSS
- CalendarHighlight
  - lands on a day the pointer is over and passes over one that cannot be picked

**End to end, `calendar.e2e.ts`**

- draws the frame of the invalid story in the colour of its error, as an invalid field is
- Calendar
  - picks a day on a click, and leaves one day of the month in the tab order
  - moves through the days with the arrow keys, Home, End and PageDown, and picks one on Enter
  - pages a month at a time with its buttons
  - picks a range across two months, and pages by both with pageBehavior visible
  - picks several days, and drops one picked again
  - draws the range the pointer would close once a start is picked, none to a day out of reach, and refuses it
  - refuses the days outside its bounds, a disabled day and an unavailable one, and the keys pass over the disabled ones
  - keeps its selection when read-only
  - read-only, leaves the highlight and focus where they were under the pointer and a press, and follows the keys
  - starts each week on its locale day, with its ISO week number
  - moves the month a year or a month picked in its views points at
  - shows only the picker or the days its view names
  - opens the view its trigger names
  - lays a right-to-left calendar out from the right, and takes ArrowLeft to the next day
  - puts the previous page button at the right edge right to left and the next at the left, each pointing outward
  - shows a Persian month, and picks its Gregorian day
  - picks two ranges, a day after the first range ends starting the second
  - moves a range's end, takes a day out with Shift and puts it back, pulls an end in, and clears the range
  - splits and joins a range over a band that holds still, its ends growing in and sinking back, each number readable
  - fills the day between two ranges into one range, with one start and one end
  - joins picked days side by side into one band, rounded at its ends
  - shows the month and the day it is handed, and tells the owner of a page, a pick and Escape
  - keeps six rows with fixedWeeks, and hides the days of the months either side
  - marks the grid and the picked days invalid
- Calendar stories
  - opens on the current month with today marked
  - marks the days with something on, and names what a picked one holds
  - opens from a date button with focus on a day, closes on a pick, and on Escape
  - goes back to the days from its Days trigger
  - numbers each calendar's days in its own system and digits, with narrow weekdays where short ones are words
  - writes the weekdays short, narrow or long as weekdayFormat asks
  - moves the new month in as the old one leaves, as the navigation menu does, and fits the viewport to it
  - slides one highlight from day to day under the pointer, passing over a day that cannot be picked
- Calendar story layout at 1280px
  - fits the single story to its months, inside the page, with every part inside its calendar
  - fits the range story to its months, inside the page, with every part inside its calendar
  - fits the multiple story to its months, inside the page, with every part inside its calendar
  - fits the range-length story to its months, inside the page, with every part inside its calendar
  - fits the multiple-cap story to its months, inside the page, with every part inside its calendar
  - fits the bounds story to its months, inside the page, with every part inside its calendar
  - fits the read-only story to its months, inside the page, with every part inside its calendar
  - fits the week-numbers story to its months, inside the page, with every part inside its calendar
  - fits the views story to its months, inside the page, with every part inside its calendar
  - fits the right-to-left story to its months, inside the page, with every part inside its calendar
  - fits the persian story to its months, inside the page, with every part inside its calendar
  - fits the multi-range story to its months, inside the page, with every part inside its calendar
  - fits the controlled story to its months, inside the page, with every part inside its calendar
  - fits the fixed-weeks story to its months, inside the page, with every part inside its calendar
  - fits the invalid story to its months, inside the page, with every part inside its calendar
  - fits the today story to its months, inside the page, with every part inside its calendar
  - fits the events story to its months, inside the page, with every part inside its calendar
  - fits the in-popover story to its months, inside the page, with every part inside its calendar
  - fits the calendar-systems story to its months, inside the page, with every part inside its calendar
  - fits the weekday-names story to its months, inside the page, with every part inside its calendar
- Calendar story layout at 390px
  - fits the single story to its months, inside the page, with every part inside its calendar
  - fits the range story to its months, inside the page, with every part inside its calendar
  - fits the multiple story to its months, inside the page, with every part inside its calendar
  - fits the range-length story to its months, inside the page, with every part inside its calendar
  - fits the multiple-cap story to its months, inside the page, with every part inside its calendar
  - fits the bounds story to its months, inside the page, with every part inside its calendar
  - fits the read-only story to its months, inside the page, with every part inside its calendar
  - fits the week-numbers story to its months, inside the page, with every part inside its calendar
  - fits the views story to its months, inside the page, with every part inside its calendar
  - fits the right-to-left story to its months, inside the page, with every part inside its calendar
  - fits the persian story to its months, inside the page, with every part inside its calendar
  - fits the multi-range story to its months, inside the page, with every part inside its calendar
  - fits the controlled story to its months, inside the page, with every part inside its calendar
  - fits the fixed-weeks story to its months, inside the page, with every part inside its calendar
  - fits the invalid story to its months, inside the page, with every part inside its calendar
  - fits the today story to its months, inside the page, with every part inside its calendar
  - fits the events story to its months, inside the page, with every part inside its calendar
  - fits the in-popover story to its months, inside the page, with every part inside its calendar
  - fits the calendar-systems story to its months, inside the page, with every part inside its calendar
  - fits the weekday-names story to its months, inside the page, with every part inside its calendar

</details>
<!-- /behaviour -->

## Features

- `Calendar.Grid` draws the month itself: a `Calendar.Weekdays` row, then a `role="row"` per week holding
  a `Calendar.Day` per day. `month` picks which shown month it draws, and a function child draws each day.
- `showWeekNumber` starts each week row with its ISO week number in a `role="rowheader"`.
- `unavailable` takes dates that stay focusable but cannot be picked, such as a booked day. The arrow keys
  stop on them, picking one is refused aloud, and a range cannot span one, so while a range is open the days
  past the booked day nearest its start are out of reach.
- `readOnly` lets focus move while nothing can be picked. The pointer then moves neither focus nor the highlight,
  and a press leaves focus where it was, so no day is marked that could not be picked. `invalid` marks the
  selection invalid.
- `minDays` and `maxDays` hold a range to a length, ends included, and `maxDays` caps how many days `multi`
  picks. A day a press would break either on reads `data-out-of-reach` and `aria-disabled`, the highlight
  passes over it, and pressing it is refused aloud. A value handed in that already breaks them can still be
  mended.
- While a range is open, the days a press on the focused day would add read `data-preview`, and the range
  flags draw the range that press would close. The pointer and the keys both move it, `aria-selected` stays
  the selection's, and a press that would be refused draws none.
- `pageBehavior: 'visible'` moves every shown month on next, previous, PageUp and PageDown.
- `Calendar.MonthView` and `Calendar.YearView` are keyboard grids with rows, one tab stop, arrow keys,
  Home, End, PageUp and PageDown, and `columns` for the row length.
- `Calendar.ViewTrigger` opens the view its `view` names and reads `data-state="active"` while it shows, so a
  header button can open the month or the year view, as Ark's `ViewTrigger` does. Only a pick inside a view
  changed it, and the context that holds the view was not exported.
- The engine reads a locale's first day and weekend from `Intl.Locale` (`getLocaleWeekInfo`).

## Fixed

- Exactly one shown day is in the tab order, and the stop follows the view when the nav buttons move it. A
  day drawn from a neighbouring month never holds it, so two months showing the same week give one stop.
- With several months shown, arrow keys moving between them leave the view where it is.
- The month and year views were buttons in a `role="grid"` with no rows, which axe reported as invalid
  ARIA.
- A week's number is read from its Thursday, so a row starting on Sunday or Saturday no longer takes the
  previous week's number.
- `isWeekend` follows the locale's weekend, Friday and Saturday for `ar-SA`.
- The root writes its direction as `dir`, from `dir`, then `locale.direction`, then the script the locale is
  written in (`getLocaleDirection`), then a `DirectionProvider`. A right-to-left locale ran the arrow keys right
  to left while the days still ran left to right.
- The root writes the locale as `lang`, so a screen reader reads the month and weekday names in their language.
  CSS lowered for older browsers, as Bun and Lightning CSS lower `inset-inline-start`, reads the direction off
  `lang`, so without it a right-to-left calendar laid its page buttons out left to right.
- In development under StrictMode, a key pressed before React ran the calendar's mount effects moved the
  tab stop to the next day but left focus on the day before. The replayed cleanup cancelled the frame
  that moves focus.
- A day focused some other way than the arrow keys or the pointer, such as by a screen reader or by code, took
  no tab stop, so the next arrow key moved from the day that held it.
- The days between a range's ends read as not selected to assistive technology, where React Aria and
  react-day-picker mark the whole range selected.
- With `fixedWeeks` and `showOutsideDays={false}`, a week made only of hidden days was a `role="row"` with no
  cell a screen reader could reach, which axe reports as critical. It is now `aria-hidden`.

## Smaller and faster

- The root, the month view and the year view stop memoising values the engine renews on every render. The
  context provider already memoises what it is handed.
- A month or year cell takes its name from its text, where it repeated the text in `aria-label`.

## Breaking changes

- `ICalendar.IContext` drops `mode`, which no part read.
- With a `locale` and no `weekStartDay`, the week starts on the locale's first day, Monday for `de-DE`,
  where it always started on Sunday. Pass `weekStartDay: 0` to keep Sunday.
- A calendar in a right-to-left locale lays out right to left under a left-to-right `DirectionProvider` or page,
  since every name in it is written in that locale. Pass `dir="ltr"` to keep it left to right.
- `Calendar.Nav` is a `role="group"`, where it was a `navigation` landmark. Every calendar on a page added a
  landmark of the same name, and page buttons inside a widget are not a part of the page to jump to.

## registry-ui

- `Calendar` and `MotionCalendar` take `weekStartDay`, `showWeekNumber`, `pageBehavior`, `unavailable`,
  `readOnly` and `invalid`. An unavailable day is struck through and stays focusable, and an invalid
  selection is drawn in the destructive colour.
- `Calendar` and `MotionCalendar` take `minDays` and `maxDays` on the range modes and `maxDays` on `multi`.
  A day out of reach inside a range's band fades only its number, so the band runs through it unbroken.
- The focus ring comes from the day's `data-focused`, so it sits on the one day holding the tab stop,
  where two months drawing the same day drew two rings.
- `ICalendarHeaderProps.adapter` is required (breaking for a header rendered by hand). `Calendar` and
  `MotionCalendar` always hand theirs on, so the header's own `NativeAdapter` default never ran.
- A day in Hebrew numerals is one helper, `toHebrewNumeral` in `calendar.libs.ts`, shared by both day cells.
- The `calendar-16` example works out today and its booked days when it mounts, where it did so once
  when the module loaded, so a page open past midnight or a long-running server showed a stale day.

## Later

A date picker is a `Calendar` in a `Popover`, as the registry examples compose it, so there is no DatePicker
part.
