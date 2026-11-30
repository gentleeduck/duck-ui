---
'@gentleduck/registry-ui': patch
---

`ButtonGroupSeparator` shows between two buttons. The button after it no longer slides a pixel over it, which is how the group merges the borders of neighbouring buttons and which covered the whole separator. It is drawn in a tint of the foreground rather than `--input`, which the dark theme sets to the same colour as a secondary button. The dark theme's tint is a little stronger, so the line stands out from the buttons beside it as clearly as it does in light.
