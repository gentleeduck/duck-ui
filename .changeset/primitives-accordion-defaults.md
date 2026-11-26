---
'@gentleduck/primitives': minor
---

The accordion's defaults favour the reader. A single accordion collapses by default, so pressing the open item closes it; pass `collapsible={false}` to keep one item open. Closed content stays in the page as `hidden="until-found"` by default, so the browser's find-in-page opens the item holding a match; pass `hiddenUntilFound={false}` to unmount it, as before. Hidden content is never measured, so a page of closed items lays out once rather than once per item. `forceMount` still leaves closed content's visibility to the page. registry-ui's `Accordion` follows both, and its examples drop the props that now restate them.
