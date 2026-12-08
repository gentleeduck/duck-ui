---
'@gentleduck/lazy': patch
'@gentleduck/registry-ui': patch
'@gentleduck/gen': patch
---

Publishes real version ranges for the dependencies the repo writes as `catalog:` or `workspace:`. The last releases reached npm with those references left in, and no package manager outside the repo can install them.
