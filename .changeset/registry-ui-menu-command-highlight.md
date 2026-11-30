---
'@gentleduck/registry-ui': minor
---

`DropdownMenu`, `ContextMenu`, `Menubar` and `Command`, and so `Combobox`, slide one highlight behind their items to the one the pointer or the keys are on, as `Select` does, in their motion versions too. Their items no longer paint a background of their own on focus, hover or `data-highlighted`, only their text; a class reaching `[data-slot=menu-highlight]` or `[data-slot=command-highlight]` restyles the highlight. A content given through `asChild` is left as it is, with no highlight put in it.
