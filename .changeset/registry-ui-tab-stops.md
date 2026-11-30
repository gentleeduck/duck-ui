---
'@gentleduck/registry-ui': patch
---

A tab panel is a Tab stop only while nothing inside it can take focus, as the WAI-ARIA tabs pattern asks, so a panel holding a control no longer costs a second press. `MotionSelectTrigger` puts its tap scale on the trigger itself, where a wrapping element became an unnamed Tab stop before it.
