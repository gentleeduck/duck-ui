---
'@gentleduck/primitives': minor
'@gentleduck/registry-ui': minor
---

The highlight under a list's items takes the `data-variant` of the item it is on, so a list can colour it per item.

The highlight in a dropdown or context menu turns red as it slides under a destructive `DropdownMenuItem` or `ContextMenuItem`, and grey again as it leaves, where it stayed the same grey as under the items beside it. Both items read their classes from a cva in their module's constants, `dropdownMenuItemVariants` and `contextMenuItemVariants`, with the same `destructive` classes, so one list of row actions looks the same drawn as either menu. `Button` takes `variant="destructiveGhost"`: red text on no background until a hover tints it, for a delete repeated on every row.
