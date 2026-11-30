---
'@gentleduck/registry-ui': patch
---

A radio item shows a pointer and turns the destructive colour with `aria-invalid`, as the checkbox and switch do; it showed neither.

`MotionSwitch` is outlined in `muted-foreground` at 70% while off, as `Switch` is, where an inline border colour gave it the faint border colour. It turns destructive with `aria-invalid`, and its focus ring shows only for the keyboard, where a click ringed it too.

`MotionCheckboxWithLabel` passes the div props it is given, a title, an aria attribute or a handler, to its row, as `CheckboxWithLabel` does. They were dropped.

`CheckboxGroup`'s `defaults` takes `checkbox` and `label` alone, each optional. Its type asked for a whole `CheckboxWithLabel`'s props, both parts required.
