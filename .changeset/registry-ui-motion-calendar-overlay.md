---
'@gentleduck/registry-ui': patch
---

`MotionCalendar` no longer springs in a second time inside a `MotionPopover` or `MotionDialog`: it rides the overlay's entrance. Its overshoot past full size no longer overflows the popover for a few frames, so no scrollbar flashes in it and a popover opened above its button no longer jumps.
