---
'@gentleduck/docs': patch
---

An example's root never outgrows its preview, so an example given a fixed width shrinks on a phone. `revealFocused` is exported: as a focus handler it scrolls a control that is half in view fully into every scrolling box around it. The sidebar brings the page's own link into view, at once when the page loads and smoothly on a move between pages; it used to scroll a box that does not scroll, so a page low in the list opened with its link out of sight.

A preview pads its example 16px at the sides below `sm`, and 40px from there up as before, so an example as wide as a phone allows is not squeezed.
