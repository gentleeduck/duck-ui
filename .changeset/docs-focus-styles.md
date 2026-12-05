---
'@gentleduck/docs': patch
---

The docs components' focus styles match the library's: `outline-hidden` instead of `outline-none`, so Windows High Contrast still draws an outline, and the table-of-contents marker and the preview's resize handle name the properties they animate instead of `transition-all`. A link inside an example's preview no longer navigates the page, so a demo's placeholder link neither scrolls the docs to the top nor leaves them. The docs app marks its page wrapper `data-drawer-wrapper`, the drawer's own attribute.
