---
'@gentleduck/registry-ui': patch
---

The carousel now reads the arrow keys after its slides do, not before. A field or a widget in a slide keeps its own arrow keys, and an `onKeyDown` given to the carousel runs first. A vertical carousel now pages with the up and down keys, not left and right.
