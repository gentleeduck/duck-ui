---
'@gentleduck/registry-ui': patch
'@gentleduck/docs': patch
---

Focus rings are drawn whole wherever a box around them clips. An accordion item no longer clips its own trigger's ring, since its content already clips itself for the animation. Sidebar menu rows draw their ring inside the row, so a scrolling sidebar or a collapsing group cannot cut it. A motion tab panel sits 4px in from the box that clips its slide, with that box pulled 4px out, so its ring shows and its content stays where it was. A resize handle shows focus as a ring-coloured bar over its hit area, since a ring around a line that spans its group is cut at both ends. The json editor shows focus as its border alone, which is all the clipped ring ever showed. A scroll area leaves 4px at its edge when Tab scrolls a control into view.

In the docs, sidebar and "On this page" links draw their ring inside the link, tab bar tabs draw it over their underline so it frames the whole tab, the breadcrumb no longer clips its first link, and an example wider than its preview starts at the left edge instead of spilling past it where no scroll reaches.

A resizable panel draws a ring inside itself when Chrome makes it a Tab stop, which it does once the panel's content overflows. A chart shows a ring when Tab reaches it, where its outline was hidden. A `typeset-scroll` wrapper shows a ring when it takes focus.

In the docs, a Callout with an icon lets its text column shrink, so long code in it wraps instead of widening the page on a phone, and a control that takes focus inside an example wider than its preview is scrolled fully into view.
