---
'@gentleduck/calendar': minor
---

`multi-range` presses are reworked. A press on a day touching a range joins the day on, so the one day between two ranges fills them into one, where it opened a range of its own that drew three range ends side by side. A press on a range's start or end reopens the range from its other end, so the next press moves that end, and a press inside a range pulls its nearer end in to the day; both started a second range over the first. Pressing a range's two ends in turn clears it, where there was no way to. Shift with a press takes one day out of a range of any length, where a range of five days or fewer ignored it, and puts an unpicked day back in joined with the ranges either side, so a day split out can be joined again.

A Shift-press while a range was open moved the open range out of last place, so the next press opened a second one and every later press left another start day stranded. The open range now stays last, and a value handed in out of order is put back in order on the next press.
