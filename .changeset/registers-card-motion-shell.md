---
'@gentleduck/registers': patch
---

`duck add card` installs the motion shell that `MotionCard` imports its prop types from, so the card's files compile in a project that has not added a component which brings it.
