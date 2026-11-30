---
'@gentleduck/registry-ui': patch
---

`PopoverContent`, `DropdownMenuContent`, `ContextMenuContent` and their submenus, plain and motion, keep 10px from the edge of the screen, as `SelectContent` does. A popup pushed back from past the edge used to stop against it, on a phone most often. `collisionPadding` sets another margin.
