---
'@gentleduck/registry-ui': patch
---

`DialogContent` and `AlertDialogContent` ease out as they open, on the `expo` curve, where they eased in and out. They turn solid within four frames rather than eight, so the page under them, a button's label often, stops showing through their text almost at once, and the zoom from 95% is mostly done before their text can be read. Closing is unchanged.
