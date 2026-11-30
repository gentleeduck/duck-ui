---
'@gentleduck/registry-ui': patch
---

`DrawerContent` speeds up off the screen as it closes, over 200ms, where it eased out over 500ms and left its last strip at the edge for a third of a second. Its overlay fades at an even rate, over 300ms in and 200ms out, so the blur under it no longer switches on or off in a frame. Opening is unchanged.
