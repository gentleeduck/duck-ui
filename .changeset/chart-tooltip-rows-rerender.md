---
'@gentleduck/registry-ui': patch
---

Tooltip rows now redraw only when the point under the pointer changes. Before, every row redrew on every pointer move, because each was handed the tooltip's label, a new element each time, even when it did not show it.
