---
'@gentleduck/primitives': patch
---

`Avatar`, `AvatarImage` and `AvatarFallback` render their element themselves, and `Avatar` provides its context without a provider component, so an avatar and its fallback are five nodes in React's tree where they were eight. Mounting or updating a hundred avatars runs about a fifth less script. Its bundle also leaves out the `Primitive` components it no longer renders, which were about a twentieth of it.
