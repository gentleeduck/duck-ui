---
'@gentleduck/registry-ui': patch
---

`CommandDialog` and `MotionCommandDialog` are as tall as what they show, rather than a fixed 500px. A search that matched nothing left 374px of blank panel under its message, and a short list left the same under its last item. The top stays where the 500px panel opened, so the search does not move as results come and go, and the panel stops 1rem short of the bottom of the window. A height in `contentClassName` fixes it as before.
