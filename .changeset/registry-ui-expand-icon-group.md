---
'@gentleduck/registry-ui': patch
---

An `AnimationIcon` slides in only when its own `expandIcon` button is hovered or focused. It answered any hovered `group` around the button, so a card with `group` showed every icon in it at once.
