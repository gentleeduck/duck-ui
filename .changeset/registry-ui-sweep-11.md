---
'@gentleduck/registry-ui': patch
---

AccordionTrigger takes `level`, the heading level of its item's header, 3 by default. SidebarInset takes `asChild`, so a page that already has a main landmark can render it as another element. ChartContainer moves its `aria-label` onto the chart the keyboard reaches, and a chart given none is named by its series' labels. Below the `sm` breakpoint a carousel's previous and next buttons sit inside the slides, where a narrow screen still shows them. Checkboxes, radios, switches, slider thumbs and sidebar actions take taps across 24px through an invisible layer, and look as they did. A closed MotionSelect shows what is picked, as Select does; its trigger stayed empty until the list was opened, since it rendered none of its items while closed.
