---
'@gentleduck/calendar': minor
---

The locale config takes `weekdayFormat`, `'long'`, `'short'` or `'narrow'`, for how `state.weekdays` is written. Without it the names are short, as before, except in Arabic, Persian, Hebrew and Urdu, which get narrow ones: their short names are the whole word and ran into each other in a day's column. A keyboard move no longer pulls focus back into the calendar when focus left it within the same frame, as a popover closing on a picked day sends it to its trigger; focus fell to the page once the popover unmounted. It also passes over a day inside an inert element, as a month leaving the page is, which may hold the same date.
