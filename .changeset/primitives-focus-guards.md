---
'@gentleduck/primitives': patch
---

A dialog, popover, menu or select puts its focus guards on the page only while it is open, so one kept mounted while closed no longer leaves two invisible Tab stops at the start and end of the page. `useFocusGuards` takes an `enabled` flag.

A dialog's overlay takes the pointer only while the dialog is open. Kept mounted while closed, it had covered the whole page invisibly and caught every click.
