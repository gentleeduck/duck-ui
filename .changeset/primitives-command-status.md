---
'@gentleduck/primitives': patch
---

A command list's empty state and status render in a slot just before the listbox instead of inside it, since a listbox may hold only options and groups. They keep their status role and their place on screen, and the list renders no more often than before.
