---
'@gentleduck/docs': patch
---

A table or code block that scrolls takes focus and a name from the heading above it, so the arrow keys scroll it. The empty section links beside each heading leave the Tab order. Inline code is never under 14px and wraps when it is too long for its line. The sidebar matches the table of contents: 14px titles at medium weight, 14px links in the muted colour that brighten on hover, and the current page in the text colour. The breadcrumb's links stand 24px tall, and it names each page by its title in the nav, with a folder with no page in capitals where its name is an acronym, so `duck-ui` reads Duck UI rather than Duck Ui. The preview's copy button copies the example's code, which it had read from the wrong child of the code block, and copies over plain http too, where the browser has no Clipboard API; it shows the check only once the copy has happened.
