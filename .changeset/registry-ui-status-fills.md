---
'@gentleduck/registry-ui': minor
---

`Badge` and `Button` take a `success` variant and a `success-soft` variant, beside `destructive` and `warning`.

`destructive`, `warning` and `success` are drawn one way. In light mode the fill is solid and darkens on hover. In dark mode it dims, destructive to 75% and the other two to 60%, so white text reads on it at 4.6:1 or better in every theme, and it dims a further step on hover. A soft variant is a step darker in light mode, a 50% fill under a full-colour border and on hover a 75% fill under a border 15% darker, where its 40% border barely showed; in dark mode its hover now dims, where it brightened under the text. Warning was 90% in light and faded on hover; destructive faded on hover in light and dark.

Warning text in light mode, on an `Input` with `data-warning` and in the warning examples, is drawn 30% darker than the warning colour, so it reads at 4.9:1 on white where it read at 2.1:1. Dark mode keeps the warning colour.
