---
'@gentleduck/registry-ui': patch
'@gentleduck/registers': patch
---

`Calendar` and `MotionCalendar` join picked days side by side into one band, rounded at its ends, as a range is drawn, where each was a separate rounded square. A picked day now grows into place on the highlight's curve over a band that holds still, so a range joins and splits smoothly, its ends sinking into the band or growing out of it, with the number turning halfway through so it stays readable. The highlight tints the day it is on, so it shows on a range's band as well as on a bare day. The multi-range example with Shift is built on `mode="multi-range"`, where it drew its own ranges over single picks, and the other multi-range example's remove button takes away the range it is beside, where an open range could make it take the next one.
