---
'@gentleduck/registry-ui': patch
---

A `ButtonGroup` nested in another now sits the whole `gap-2` from its neighbour, 8px rather than 7. The outer group pulled each nested group back by the pixel it uses to merge the borders of neighbouring buttons.
