---
'@gentleduck/docs': major
---

`ComponentPreview` renders its example once the preview nears the screen, read by `@gentleduck/lazy`. The examples further down wait for the page's load, then render one at a time while the browser is idle, each once the one before it has drawn. The examples in view draw first, and a page with many examples no longer mounts them all in one long task.

**Breaking**

- `@gentleduck/lazy` is a new peer dependency.
