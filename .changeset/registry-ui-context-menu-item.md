---
'@gentleduck/registry-ui': minor
---

`ContextMenuItem` takes `variant="destructive"`, which draws an action such as a delete in the destructive colour. An icon in a `ContextMenuItem` or a `ContextMenuSubTrigger` is sized to 16px and sits a gap from the text, as in the dropdown menu. `ContextMenuCheckboxItem` and `ContextMenuRadioItem` keep the same gap, so a shortcut no longer touches the label of a menu sized to its rows. `ContextMenuShortcut` reads left to right in a right-to-left menu, where `Ctrl+[` was drawn as `]+Ctrl`.
