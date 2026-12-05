---
'@gentleduck/docs': patch
'@gentleduck/registry-ui': patch
---

`@gentleduck/docs` takes any `lucide-react` from 1.6.0 up as its peer, where it asked for exactly 1.6.0. An app on a newer `lucide-react` got a second copy for the docs components, which names an icon without the alias classes the newer copy adds, so the icons it drew failed hydration against the server's. `@gentleduck/registry-ui` depends on `lucide-react` 1.47.0.
