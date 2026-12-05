---
'@gentleduck/docs': major
---

Code no longer reads `--duck-font-style`, and an example's preview no longer sets `not-italic`. Both served the docs site's italic mode, which is gone.

**Breaking**

- A page that set `--duck-font-style` to italicise its code sets `font-style` on the code itself.
