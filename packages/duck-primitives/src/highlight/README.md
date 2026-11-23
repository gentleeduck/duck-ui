# Highlight

One element under a list's items that moves to the item the pointer is over or the keyboard is on. It writes its own
position and size, so a CSS transition on them makes it slide, and a fast pointer still passes over every item between.
`data-visible` says it is on an item, and `data-instant` that it has just appeared there, so it lands rather than slides
in. `data-variant` is copied from the item it is on, so a menu can turn it red under a destructive item, and
`--gentleduck-highlight-radius` carries the item's corners, for items shaped by where they sit, as a joined toggle
group's are.

| Part | Where |
|---|---|
| Primitive | `@gentleduck/primitives/highlight` |
| API docs | [`duck-primitives/api/highlight.mdx`](../../../../apps/duck/content/docs/duck-primitives/api/highlight.mdx) |
| Used by | `Select.Highlight` over the options, `Calendar.Highlight` over the days and the month and year cells, `Highlight` in `dropdown-menu`, `context-menu` and `menubar` over the items, `Command.Highlight`, and `Highlight` along a menubar's triggers, a navigation menu's list and content, a toggle group, a pagination, a sidebar's menu and sub-menu, and an item group's links |

Its place comes from the items' `offsetLeft` and `offsetTop` rather than their rendered boxes, as
`NavigationMenu.Viewport` measures, so a popover zooming in or a month sliding past does not throw it off. It goes a
frame after the pointer leaves or focus does, so the next item can take it over in between: a select focuses its list
between two of its options, and without the frame the highlight faded out and back in on every one.

A submenu renders inside its menu, so the menu's highlight hears the submenu's pointer and focus events too. Each
highlight keeps to the items of its own list, skipping any inside a list with a highlight of its own. An item marked
`aria-expanded="true"` keeps it while what it opened is open: a menu keeps focus on a sub-trigger while the pointer
crosses other items on the way into its submenu, and the highlight stays with focus rather than with the pointer.
With `hold` off it does not, for items that expand in place: a sidebar's collapsible groups stay open as the pointer
moves on, and would otherwise pin it.

Given `active`, it follows the item the list marks as active rather than the pointer and focus, for a list whose focus
stays in an input, as `Command`'s does. It watches the list with a `MutationObserver`, so it also moves as filtering
hides and shows items, and it ignores the mutations its own moves make.

With `pointer` off, it follows focus alone, for items a press cannot act on, as a read-only calendar's days.

## Tests

The stories cover a menu with a disabled action and a grid of nine tiles, and each module using it has a `Highlight`
story of its own. The end-to-end suite samples the highlight
frame by frame to see it pass through the places between two items, and runs each in Chromium, Firefox and WebKit.
The dropdown menu's `Highlight` story has a submenu, and its suite checks the menu's highlight stays on the
sub-trigger while the pointer crosses the menu into the submenu.
