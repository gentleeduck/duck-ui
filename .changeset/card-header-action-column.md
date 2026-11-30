---
'@gentleduck/registry-ui': patch
---

A `CardHeader` holding a `CardAction` now gives the title every column but the action's. The rule sizing the two columns looked for a `data-card-action` attribute nothing sets, so the action's column stretched past its button and a short title wrapped early.
