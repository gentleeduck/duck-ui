---
'@gentleduck/registry-ui': minor
---

`SheetContent`, `DialogContent` and `AlertDialogContent`, and their motion versions, take `overlayClassName`, which restyles the backdrop behind them. A lighter or blurred backdrop meant building the content from the primitives, which dropped the panel's enter and exit animation, so it appeared and vanished at once while the overlay still faded.
