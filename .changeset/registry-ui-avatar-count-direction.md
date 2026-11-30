---
'@gentleduck/registry-ui': patch
---

`AvatarGroup` and `MotionAvatarGroup` write their `+N` count left to right, so a right-to-left page shows `+2` rather than `2+`.
