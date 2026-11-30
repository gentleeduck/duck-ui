---
'@gentleduck/registry-ui': patch
---

`ChartTooltipContent` and `ChartLegendContent` now type only the props they read. Their types took every `div` prop, such as `style` or `id`, and the components dropped them, since Recharts hands the content every Tooltip and Legend prop and none can be spread onto the `div`. Passing one of those is now a type error instead of a prop that does nothing.
