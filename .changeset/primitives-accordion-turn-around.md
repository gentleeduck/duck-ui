---
'@gentleduck/primitives': patch
---

An accordion item pressed again mid-animation turns around from the size it had reached. It used to start the other animation from its first frame, so an item reopened while closing snapped shut first, and one closed while opening snapped fully open. A nested accordion's tall outer item showed it most. Closed content also no longer replays its close animation once it is hidden.
