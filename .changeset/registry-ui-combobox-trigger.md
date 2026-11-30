---
'@gentleduck/registry-ui': patch
---

The `Combobox` and `MotionCombobox` trigger is now a `combobox`, as the docs said it was. A screen reader reads the name given through `popoverTrigger`'s `aria-label`, then the picks as its value. As a button, a trigger named "Region" hid the pick, and one with no name read only the pick. A test that found the trigger by the `button` role finds it by `combobox` now.

In multiple mode the separator before the picks is drawn only when the trigger has `children` of its own, so a trigger without them no longer starts with a stray line.

The list is never narrower than 8rem, so a short trigger no longer cuts off its item labels.
