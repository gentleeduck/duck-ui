---
'@gentleduck/registers': minor
'@gentleduck/cli': minor
---

A `geist` theme, now the default: neutral greys with no tint, Vercel's Geist values, and a blue focus ring (4.44:1 in light, 7.93:1 in dark, where zinc's grey ring was 3:1). It is first in `THEME_NAMES`, so `init` offers it first and falls back to it when no base colour is given. `zinc` and the other themes are unchanged; pass `--base-color zinc` to keep the old look.

Each registry-ui entry lists exactly the packages and components its files import: `radio-group` no longer installs `label`, `collapsible` no longer installs `direction`, and the entries that relied on another component to bring in `motion`, `@gentleduck/motion` or `direction` now name them.
