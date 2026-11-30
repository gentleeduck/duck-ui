---
'@gentleduck/registry-ui': patch
---

A mixed `Checkbox` draws its bar apart from its tick, so neither turns into the other as the state changes: emptying a mixed box no longer shows a tick on the way out, and filling it grows the tick in as from an empty box, while the bar grows out of the middle of the box and shrinks back into it. In the dark theme the mixed box fills with the primary colour, where it stayed the colour of an empty box and its bar could not be seen.
