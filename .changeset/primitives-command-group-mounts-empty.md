---
'@gentleduck/primitives': patch
---

`Command.Group` hides itself when it mounts after the list with no item in it, as a group rendered only once a search comes back does. Its heading no longer shows under "nothing found" until something else in the list changes.
