---
'@gentleduck/registry-ui': patch
---

The month and year lists in a `Calendar` header open through the Popover primitive, in a layer of their own, where they were drawn inside the calendar. A popover, dialog or any box that scrolls around the calendar no longer cuts them off or takes a scrollbar for them, and each list turns above its button where the window has no room below. Focus lands on the month or year shown when a list opens and goes back to its button when it closes, and Escape closes the list alone.
