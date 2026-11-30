---
'@gentleduck/registry-ui': patch
---

`CommandShortcut` is as tall as the line it sits on, so a command row with a shortcut is no longer 4px taller than one without, and writes its keys at `text-xs`, a size under its item, as shadcn's does and the menus' shortcuts do. `Combobox` and `MotionCombobox` without a search name their list as their popover is named: by `aria-labelledby` given in `popoverContent`, or else by the trigger, which keeps an `id` given in `popoverTrigger`. The trigger's badges, a pick's label and the count the picks fold into, share one size and weight.
