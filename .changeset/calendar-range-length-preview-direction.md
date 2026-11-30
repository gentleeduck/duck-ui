---
'@gentleduck/calendar': minor
'@gentleduck/primitives': minor
'@gentleduck/registry-ui': minor
---

`minDays` and `maxDays` hold a range to a length, ends included, and `maxDays` caps how many days `multi` picks. A day a press would break either on is out of reach: it carries `data-out-of-reach` and `aria-disabled`, the highlight passes over it, and a press on it is refused aloud. While a range is open, the days past the booked day nearest its start are out of reach the same way, since no range can run through an `unavailable` day. A stay of three nights or a week at most had to be checked after the pick and the pick thrown away, and a stay across a booked day was refused only once pressed, with nothing on the grid saying which days would do.

A list of `unavailable` days is searched for the one nearest a range's start rather than walked to day by day, so a range left open years back costs a month no more than one opened in it, where a list took 2 ms a month twenty years back. A function is still asked day by day, once rather than twice.

While a range is open, the range a press on the focused day would close is drawn before the press, its new days marked `data-preview`, so the pointer or the keys show where the range will end. `aria-selected` stays the selection's, so a screen reader reads only what is picked.

With no direction given, the calendar takes it from the script its locale is written in, read by the new `getLocaleDirection`, so an Arabic calendar lays out right to left on a left-to-right page, where it followed the page and ran its Arabic names left to right. Pass `dir="ltr"` to keep a calendar left to right.

`Calendar` and `MotionCalendar` take `minDays` and `maxDays`, and a day out of reach inside a range's band fades only its number, so the band runs through it unbroken.
