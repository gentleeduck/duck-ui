---
'@gentleduck/registry-ui': patch
---

`CarouselPrevious` and `CarouselNext` with no slide to go to are marked `aria-disabled` rather than disabled. A keyboard user who pages to the end no longer loses focus to the page. Clicking one there does nothing.

An `onClick` given to either button now runs before the carousel pages, and the carousel does not page if it calls `preventDefault()`. Before, the carousel's own handler replaced it.

A `size` given to either button now applies; the default is still 32px (`icon-sm`). Before, a fixed `size-8` class overrode it.
