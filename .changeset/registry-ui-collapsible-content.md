---
'@gentleduck/registry-ui': patch
---

`CollapsibleContent` puts its `className` on a `div` inside its section, as `MotionCollapsibleContent` does, so a padding, border or margin closes with the section. Given to the section, they kept a closed panel open as a bordered strip.

`MotionCollapsibleContent` keeps its content clipped when given a `style`, which used to replace the `overflow: hidden` holding it closed, and carries `data-open` as `CollapsibleContent` does.

A closed `CollapsibleContent` or `MotionCollapsibleContent` leaves the flow once it has shut, so the gap of a flex parent no longer stays open under it, before it is first opened or after it closes.
