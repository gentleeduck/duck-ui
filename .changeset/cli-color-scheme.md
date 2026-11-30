---
'@gentleduck/cli': patch
---

The base styles `init` writes set `color-scheme` on `html`, light by default and dark under `.dark`, so scrollbars, native pickers and autofill follow the theme. They also define `--gentleduck-motion-ease`, the easing the components' transitions use, which an app without `@gentleduck/motion/css` never had.
