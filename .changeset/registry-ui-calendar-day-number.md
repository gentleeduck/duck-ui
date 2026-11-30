---
'@gentleduck/registry-ui': minor
'@gentleduck/registers': patch
---

`Calendar` and `MotionCalendar` are built on the calendar primitive's parts, so they share one implementation. Months change as the navigation menu's contents do, the new month sliding in from the side it was paged toward as the old one leaves by the other, and the calendar resizes to the new month. A highlight slides from day to day under the pointer and the keyboard, as `Select`'s does; `highlight={false}` turns it off. Each day is now a button with the grid's `gridcell` role, ringed through `:focus-visible`, and carries the primitive's `data-*` attributes; `data-selected-single` is gone, so style a single pick with `data-selected` alone. `MotionCalendar` springs in as it mounts and scales its buttons under a press; it no longer staggers its days or blurs its pages.

Each day is numbered in the calendar its adapter keeps, where a Persian, Islamic or Hebrew month showed the Gregorian day of the month. Both take `weekdayFormat`, and write Arabic weekdays narrow, whose names still overran a day's column without their article. A new example switches the weekday names, and the calendar examples install `button`, which it uses. `Select`'s highlight is now the primitive's.
