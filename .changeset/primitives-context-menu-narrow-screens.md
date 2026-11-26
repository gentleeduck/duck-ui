---
'@gentleduck/primitives': minor
---

`Popper.Content` takes `fallbackAxisSide`, `'none'` by default. Set to `'end'` or `'start'`, content with no room on its side or the opposite one tries the two sides across from them, rather than running off the screen. `ContextMenu.Content` sets it to `'end'`, so a menu opened in the middle of a phone opens below the pointer. Content with no arrow that a shift moved to fit grows from its anchor, where it grew from the corner or middle it would have had unshifted. A menu item takes the release of a press only once the pointer has moved onto it, so the press that opened a menu, let go at once, no longer chooses the item that opened or slid in under the pointer.

Every submenu sets `fallbackAxisSide` to `'end'` too, so a submenu with no room on either side of its row, as on a phone, opens below the row rather than off the screen.
