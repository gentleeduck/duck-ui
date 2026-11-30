---
'@gentleduck/registers': patch
---

In dark mode every theme's `--warning-foreground` and `--success-foreground` are the theme's `--destructive-foreground`, white, to read on the dimmed fills `Badge` and `Button` now draw. They were near black. A custom class drawing text on a solid `bg-warning` or `bg-success` in dark mode should dim that fill as the variants do.
