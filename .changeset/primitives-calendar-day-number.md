---
'@gentleduck/primitives': minor
---

A new `Highlight` part, one element under a list's items that slides to the item the pointer is over or the keyboard is on, with `Select.Highlight` over the options and `Calendar.Highlight` over the days and the month and year cells.

`Calendar.Grid` moves between months as `NavigationMenu.Content` does: it keeps the month leaving, inert, until its exit animation ends, and marks each month's weeks, now a `role="rowgroup"` page, with `data-motion`. A new `Calendar.Viewport` writes the size of what it shows as `--gentleduck-calendar-viewport-width` and `-height`, as `NavigationMenu.Viewport` does, so the calendar can resize smoothly. `Calendar.Grid` takes `renderWeekday`, and `useCalendarContext` is exported for parts of your own.

`Calendar.Day` numbers its day in the calendar its adapter keeps, in the locale's digits, and week numbers take the locale's digits too. It showed the Gregorian day of the month, so a Persian, Islamic or Hebrew month began on whatever day of the Gregorian month it fell. The weekday headings keep all seven when narrow names repeat, as S and T do in English.
