---
'@gentleduck/primitives': patch
---

`AvatarFallback` waits out `delayMs` again for a new photo once the last one showed, so a photo that replaces another and loads fast never flashes the fallback. It showed at once, since its delay had run out on the first photo. A fallback already showing stays while the next photo loads.
