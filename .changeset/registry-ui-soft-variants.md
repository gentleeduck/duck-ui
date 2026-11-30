---
'@gentleduck/registry-ui': minor
---

`Badge` and `Button` take two soft variants, `destructive-soft` and `warning-soft`: a tinted fill and border with text that reads on them, the same in light and dark.

The `border` prop is removed from `Badge`, `Button` and `HoverCardTrigger`. It changed the fill and text as well as the border, so it fought the variant: on most variants it showed nothing, and in dark mode the destructive fill won. Replace `border="destructive"` and `border="warning"` with the soft variants, `border="primary"` with `variant="outline"`, `border="secondary"` with `variant="secondary"`, and drop `border="default"`.
