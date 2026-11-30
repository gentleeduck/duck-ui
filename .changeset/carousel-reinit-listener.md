---
'@gentleduck/registry-ui': patch
---

The carousel now removes the `reInit` listener it adds, as it already did for `select`. Before, each time its effect ran again, in React Strict Mode or when its viewport changed, it left one more behind.
