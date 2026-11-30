---
'@gentleduck/registry-ui': minor
---

Every component with a sliding highlight takes `highlight`, `true` unless set: `DropdownMenuContent`, `ContextMenuContent`, `MenubarContent`, `SelectContent`, `CommandList`, their motion versions, and the menus' sub contents, which take their menu's setting unless given their own. Off, the component draws no highlight and each item draws its own focus background, a faint red under a destructive menu item. The calendar's `highlight` now reaches the month and year lists in its header too.

A `DropdownMenuItem` or `ContextMenuItem` given no `variant` takes the default one again, so its icons take the accent colour on focus as before.
