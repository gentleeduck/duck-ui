---
'@gentleduck/registry-ui': patch
---

A chart config colour can now be any CSS colour: `oklch()`, `lab()`, `color-mix()`, `light-dark()` and the other colour functions, with `var()` and `calc()` inside them. Before, only hex, a named colour, a bare `var()`, or `rgb()` and `hsl()` with plain numbers was written into the chart's styles, so a series given an oklch colour, or `hsl(var(--chart-1))`, drew with none. A value that is not a colour, such as `url()`, is still left out.
