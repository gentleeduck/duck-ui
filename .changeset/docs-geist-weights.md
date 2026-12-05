---
'@gentleduck/docs': patch
---

Code, `kbd`, `samp` and `pre` in MDX pages are set at weight 400 instead of 700, so code blocks no longer read as bold. Inline code inside `strong` follows the `strong` weight, 600.

Page titles are semibold with tight tracking, like the other headings, and table headers and tab triggers are medium. Headings no longer carry the `font-heading` class, which no theme defined.
