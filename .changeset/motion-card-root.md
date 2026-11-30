---
'@gentleduck/registry-ui': patch
---

`MotionCard`, `MotionCardHeader`, `MotionCardContent` and `MotionCardFooter` now animate the part itself rather than a `div` around it. The wrapper was what sat in the parent's layout, so a motion card overflowed a narrow flex parent where a `Card` shrinks, and classes such as `flex-1` or `col-span-2` never reached it.
