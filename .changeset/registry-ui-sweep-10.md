---
'@gentleduck/registry-ui': patch
---

The large badge has its vertical padding, which a class Tailwind never generated had left at zero. A calendar's days from the months either side are drawn at full muted strength, readable at 4.5:1. An alert's text column can shrink, so a long word or code in it wraps instead of widening the page. The upload toast's spinner stops under Reduce motion. Modal backdrops read `--overlay` and fall back to 50% black, so a theme can set them. In dark mode the destructive button fills with the red at 60%, as the badge does, so its white label stays readable now the dark red is lighter. A destructive alert's description is drawn in the full red, which its 90% shade had left at 4.17:1 on white.
