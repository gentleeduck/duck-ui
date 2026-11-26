---
'@gentleduck/calendar': patch
'@gentleduck/primitives': minor
---

A read-only calendar's pointer no longer moves focus or the highlight, and a press leaves focus where it was. A press on a day it could not pick left the highlight parked on that day, a grey mark that read as half a pick. `Highlight` takes `pointer`, which turned off makes it follow focus alone.

The calendar root writes its locale as `lang`, so a screen reader reads the month and weekday names in their language. CSS lowered for older browsers, as Bun and Lightning CSS lower `inset-inline-start`, reads the direction off `lang`, so a right-to-left calendar laid its page buttons out left to right, both chevrons pointing in.
