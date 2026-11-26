---
'@gentleduck/primitives': patch
---

Changing a controlled accordion's value no longer rewrites `hidden` on every closed item. Each closed item left the layout and joined it again, so the next item's measurement laid out the page once per accordion: a hundred accordions laid out 101 times in one update, and now lay out twice. The accordion's parts also render their element themselves, and the root and each item provide their context without a provider component, so an accordion of five items is 70 nodes in React's tree where it was 97. Updating a hundred accordions runs about a third less script, unmounting them about a fifth less, and mounting them about a tenth less. Its bundle also leaves out the `Primitive` components it no longer renders, so it stays the size it was.
