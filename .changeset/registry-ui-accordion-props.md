---
'@gentleduck/registry-ui': patch
---

`AccordionTrigger` no longer takes `asChild`, which it could never honour: it draws its label and its icon inside one button. `MotionAccordionContent` no longer takes `hiddenUntilFound`, as `AccordionContent` does not, since its closed content is inert instead.
