---
'@gentleduck/registry-ui': patch
---

A read-only `Calendar` steps back the days it did not pick to the muted text colour, so the picked days carry the view, and the pointer moves neither the highlight nor focus. A read-only `MotionCalendar`'s days no longer scale under a press, and with `highlight={false}` a read-only day draws no hover of its own.
