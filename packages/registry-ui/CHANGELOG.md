# @gentleduck/registry-ui

## 1.1.1

### Patch Changes

- 197b828: Publishes real version ranges for the dependencies the repo writes as `catalog:` or `workspace:`. The last releases reached npm with those references left in, and no package manager outside the repo can install them.
- 9272ef0: Depends on zod 4.6.7. Before 4.6.6, validating a large array whose elements fail could run the process out of memory, since zod kept an issue for every element.

## 1.1.0

### Minor Changes

- d2235e0: `minDays` and `maxDays` hold a range to a length, ends included, and `maxDays` caps how many days `multi` picks. A day a press would break either on is out of reach: it carries `data-out-of-reach` and `aria-disabled`, the highlight passes over it, and a press on it is refused aloud. While a range is open, the days past the booked day nearest its start are out of reach the same way, since no range can run through an `unavailable` day. A stay of three nights or a week at most had to be checked after the pick and the pick thrown away, and a stay across a booked day was refused only once pressed, with nothing on the grid saying which days would do.

  A list of `unavailable` days is searched for the one nearest a range's start rather than walked to day by day, so a range left open years back costs a month no more than one opened in it, where a list took 2 ms a month twenty years back. A function is still asked day by day, once rather than twice.

  While a range is open, the range a press on the focused day would close is drawn before the press, its new days marked `data-preview`, so the pointer or the keys show where the range will end. `aria-selected` stays the selection's, so a screen reader reads only what is picked.

  With no direction given, the calendar takes it from the script its locale is written in, read by the new `getLocaleDirection`, so an Arabic calendar lays out right to left on a left-to-right page, where it followed the page and ran its Arabic names left to right. Pass `dir="ltr"` to keep a calendar left to right.

  `Calendar` and `MotionCalendar` take `minDays` and `maxDays`, and a day out of reach inside a range's band fades only its number, so the band runs through it unbroken.

- d2235e0: `Calendar` and `MotionCalendar` are built on the calendar primitive's parts, so they share one implementation. Months change as the navigation menu's contents do, the new month sliding in from the side it was paged toward as the old one leaves by the other, and the calendar resizes to the new month. A highlight slides from day to day under the pointer and the keyboard, as `Select`'s does; `highlight={false}` turns it off. Each day is now a button with the grid's `gridcell` role, ringed through `:focus-visible`, and carries the primitive's `data-*` attributes; `data-selected-single` is gone, so style a single pick with `data-selected` alone. `MotionCalendar` springs in as it mounts and scales its buttons under a press; it no longer staggers its days or blurs its pages.

  Each day is numbered in the calendar its adapter keeps, where a Persian, Islamic or Hebrew month showed the Gregorian day of the month. Both take `weekdayFormat`, and write Arabic weekdays narrow, whose names still overran a day's column without their article. A new example switches the weekday names, and the calendar examples install `button`, which it uses. `Select`'s highlight is now the primitive's.

- d2235e0: `ContextMenuItem` takes `variant="destructive"`, which draws an action such as a delete in the destructive colour. An icon in a `ContextMenuItem` or a `ContextMenuSubTrigger` is sized to 16px and sits a gap from the text, as in the dropdown menu. `ContextMenuCheckboxItem` and `ContextMenuRadioItem` keep the same gap, so a shortcut no longer touches the label of a menu sized to its rows. `ContextMenuShortcut` reads left to right in a right-to-left menu, where `Ctrl+[` was drawn as `]+Ctrl`.
- d2235e0: The highlight under a list's items takes the `data-variant` of the item it is on, so a list can colour it per item.

  The highlight in a dropdown or context menu turns red as it slides under a destructive `DropdownMenuItem` or `ContextMenuItem`, and grey again as it leaves, where it stayed the same grey as under the items beside it. Both items read their classes from a cva in their module's constants, `dropdownMenuItemVariants` and `contextMenuItemVariants`, with the same `destructive` classes, so one list of row actions looks the same drawn as either menu. `Button` takes `variant="destructiveGhost"`: red text on no background until a hover tints it, for a delete repeated on every row.

- d2235e0: Every component with a sliding highlight takes `highlight`, `true` unless set: `DropdownMenuContent`, `ContextMenuContent`, `MenubarContent`, `SelectContent`, `CommandList`, their motion versions, and the menus' sub contents, which take their menu's setting unless given their own. Off, the component draws no highlight and each item draws its own focus background, a faint red under a destructive menu item. The calendar's `highlight` now reaches the month and year lists in its header too.

  A `DropdownMenuItem` or `ContextMenuItem` given no `variant` takes the default one again, so its icons take the accent colour on focus as before.

- d2235e0: `DropdownMenu`, `ContextMenu`, `Menubar` and `Command`, and so `Combobox`, slide one highlight behind their items to the one the pointer or the keys are on, as `Select` does, in their motion versions too. Their items no longer paint a background of their own on focus, hover or `data-highlighted`, only their text; a class reaching `[data-slot=menu-highlight]` or `[data-slot=command-highlight]` restyles the highlight. A content given through `asChild` is left as it is, with no highlight put in it.
- d2235e0: `SheetContent`, `DialogContent` and `AlertDialogContent`, and their motion versions, take `overlayClassName`, which restyles the backdrop behind them. A lighter or blurred backdrop meant building the content from the primitives, which dropped the panel's enter and exit animation, so it appeared and vanished at once while the overlay still faded.
- d2235e0: `Badge` and `Button` take two soft variants, `destructive-soft` and `warning-soft`: a tinted fill and border with text that reads on them, the same in light and dark.

  The `border` prop is removed from `Badge`, `Button` and `HoverCardTrigger`. It changed the fill and text as well as the border, so it fought the variant: on most variants it showed nothing, and in dark mode the destructive fill won. Replace `border="destructive"` and `border="warning"` with the soft variants, `border="primary"` with `variant="outline"`, `border="secondary"` with `variant="secondary"`, and drop `border="default"`.

- d2235e0: `Badge` and `Button` take a `success` variant and a `success-soft` variant, beside `destructive` and `warning`.

  `destructive`, `warning` and `success` are drawn one way. In light mode the fill is solid and darkens on hover. In dark mode it dims, destructive to 75% and the other two to 60%, so white text reads on it at 4.6:1 or better in every theme, and it dims a further step on hover. A soft variant is a step darker in light mode, a 50% fill under a full-colour border and on hover a 75% fill under a border 15% darker, where its 40% border barely showed; in dark mode its hover now dims, where it brightened under the text. Warning was 90% in light and faded on hover; destructive faded on hover in light and dark.

  Warning text in light mode, on an `Input` with `data-warning` and in the warning examples, is drawn 30% darker than the warning colour, so it reads at 4.9:1 on white where it read at 2.1:1. Dark mode keeps the warning colour.

### Patch Changes

- d2235e0: A `ButtonGroup` nested in another now sits the whole `gap-2` from its neighbour, 8px rather than 7. The outer group pulled each nested group back by the pixel it uses to merge the borders of neighbouring buttons.
- d2235e0: `ButtonGroupSeparator` shows between two buttons. The button after it no longer slides a pixel over it, which is how the group merges the borders of neighbouring buttons and which covered the whole separator. It is drawn in a tint of the foreground rather than `--input`, which the dark theme sets to the same colour as a secondary button. The dark theme's tint is a little stronger, so the line stands out from the buttons beside it as clearly as it does in light.
- d2235e0: A `CardHeader` holding a `CardAction` now gives the title every column but the action's. The rule sizing the two columns looked for a `data-card-action` attribute nothing sets, so the action's column stretched past its button and a short title wrapped early.
- d2235e0: `CarouselPrevious` and `CarouselNext` with no slide to go to are marked `aria-disabled` rather than disabled. A keyboard user who pages to the end no longer loses focus to the page. Clicking one there does nothing.

  An `onClick` given to either button now runs before the carousel pages, and the carousel does not page if it calls `preventDefault()`. Before, the carousel's own handler replaced it.

  A `size` given to either button now applies; the default is still 32px (`icon-sm`). Before, a fixed `size-8` class overrode it.

- d2235e0: The carousel now reads the arrow keys after its slides do, not before. A field or a widget in a slide keeps its own arrow keys, and an `onKeyDown` given to the carousel runs first. A vertical carousel now pages with the up and down keys, not left and right.
- d2235e0: The carousel now removes the `reInit` listener it adds, as it already did for `select`. Before, each time its effect ran again, in React Strict Mode or when its viewport changed, it left one more behind.
- d2235e0: A chart config colour can now be any CSS colour: `oklch()`, `lab()`, `color-mix()`, `light-dark()` and the other colour functions, with `var()` and `calc()` inside them. Before, only hex, a named colour, a bare `var()`, or `rgb()` and `hsl()` with plain numbers was written into the chart's styles, so a series given an oklch colour, or `hsl(var(--chart-1))`, drew with none. A value that is not a colour, such as `url()`, is still left out.
- d2235e0: `ChartTooltipContent` and `ChartLegendContent` now type only the props they read. Their types took every `div` prop, such as `style` or `id`, and the components dropped them, since Recharts hands the content every Tooltip and Legend prop and none can be spread onto the `div`. Passing one of those is now a type error instead of a prop that does nothing.
- d2235e0: A legend entry for a series the chart config does not name now shows the series' own name. Before, it showed its swatch and no text.
- d2235e0: Tooltip rows now redraw only when the point under the pointer changes. Before, every row redrew on every pointer move, because each was handed the tooltip's label, a new element each time, even when it did not show it.
- e815b65: Focus rings are drawn whole wherever a box around them clips. An accordion item no longer clips its own trigger's ring, since its content already clips itself for the animation. Sidebar menu rows draw their ring inside the row, so a scrolling sidebar or a collapsing group cannot cut it. A motion tab panel sits 4px in from the box that clips its slide, with that box pulled 4px out, so its ring shows and its content stays where it was. A resize handle shows focus as a ring-coloured bar over its hit area, since a ring around a line that spans its group is cut at both ends. The json editor shows focus as its border alone, which is all the clipped ring ever showed. A scroll area leaves 4px at its edge when Tab scrolls a control into view.

  In the docs, sidebar and "On this page" links draw their ring inside the link, tab bar tabs draw it over their underline so it frames the whole tab, the breadcrumb no longer clips its first link, and an example wider than its preview starts at the left edge instead of spilling past it where no scroll reaches.

  A resizable panel draws a ring inside itself when Chrome makes it a Tab stop, which it does once the panel's content overflows. A chart shows a ring when Tab reaches it, where its outline was hidden. A `typeset-scroll` wrapper shows a ring when it takes focus.

  In the docs, a Callout with an icon lets its text column shrink, so long code in it wraps instead of widening the page on a phone, and a control that takes focus inside an example wider than its preview is scrolled fully into view.

- e815b65: `@gentleduck/docs` takes any `lucide-react` from 1.6.0 up as its peer, where it asked for exactly 1.6.0. An app on a newer `lucide-react` got a second copy for the docs components, which names an icon without the alias classes the newer copy adds, so the icons it drew failed hydration against the server's. `@gentleduck/registry-ui` depends on `lucide-react` 1.47.0.
- d2235e0: `MotionCard`, `MotionCardHeader`, `MotionCardContent` and `MotionCardFooter` now animate the part itself rather than a `div` around it. The wrapper was what sat in the parent's layout, so a motion card overflowed a narrow flex parent where a `Card` shrinks, and classes such as `flex-1` or `col-span-2` never reached it.
- d2235e0: `AccordionTrigger` no longer takes `asChild`, which it could never honour: it draws its label and its icon inside one button. `MotionAccordionContent` no longer takes `hiddenUntilFound`, as `AccordionContent` does not, since its closed content is inert instead.
- d2235e0: `AvatarGroup` and `MotionAvatarGroup` write their `+N` count left to right, so a right-to-left page shows `+2` rather than `2+`.
- d2235e0: `Calendar` and `MotionCalendar` join picked days side by side into one band, rounded at its ends, as a range is drawn, where each was a separate rounded square. A picked day now grows into place on the highlight's curve over a band that holds still, so a range joins and splits smoothly, its ends sinking into the band or growing out of it, with the number turning halfway through so it stays readable. The highlight tints the day it is on, so it shows on a range's band as well as on a bare day. The multi-range example with Shift is built on `mode="multi-range"`, where it drew its own ranges over single picks, and the other multi-range example's remove button takes away the range it is beside, where an open range could make it take the next one.
- d2235e0: The month and year lists in a `Calendar` header open through the Popover primitive, in a layer of their own, where they were drawn inside the calendar. A popover, dialog or any box that scrolls around the calendar no longer cuts them off or takes a scrollbar for them, and each list turns above its button where the window has no room below. Focus lands on the month or year shown when a list opens and goes back to its button when it closes, and Escape closes the list alone.
- d2235e0: The month list in the calendar's header names each month the way the locale shortens it, as its trigger does. It cut every name to three letters, so French listed `jui` for both June and July, and a Hebrew leap year listed its two Adars alike.
- d2235e0: A read-only `Calendar` steps back the days it did not pick to the muted text colour, so the picked days carry the view, and the pointer moves neither the highlight nor focus. A read-only `MotionCalendar`'s days no longer scale under a press, and with `highlight={false}` a read-only day draws no hover of its own.
- d2235e0: A mixed `Checkbox` draws its bar apart from its tick, so neither turns into the other as the state changes: emptying a mixed box no longer shows a tick on the way out, and filling it grows the tick in as from an empty box, while the bar grows out of the middle of the box and shrinks back into it. In the dark theme the mixed box fills with the primary colour, where it stayed the colour of an empty box and its bar could not be seen.
- d2235e0: A radio item shows a pointer and turns the destructive colour with `aria-invalid`, as the checkbox and switch do; it showed neither.

  `MotionSwitch` is outlined in `muted-foreground` at 70% while off, as `Switch` is, where an inline border colour gave it the faint border colour. It turns destructive with `aria-invalid`, and its focus ring shows only for the keyboard, where a click ringed it too.

  `MotionCheckboxWithLabel` passes the div props it is given, a title, an aria attribute or a handler, to its row, as `CheckboxWithLabel` does. They were dropped.

  `CheckboxGroup`'s `defaults` takes `checkbox` and `label` alone, each optional. Its type asked for a whole `CheckboxWithLabel`'s props, both parts required.

- d2235e0: `CollapsibleContent` puts its `className` on a `div` inside its section, as `MotionCollapsibleContent` does, so a padding, border or margin closes with the section. Given to the section, they kept a closed panel open as a bordered strip.

  `MotionCollapsibleContent` keeps its content clipped when given a `style`, which used to replace the `overflow: hidden` holding it closed, and carries `data-open` as `CollapsibleContent` does.

  A closed `CollapsibleContent` or `MotionCollapsibleContent` leaves the flow once it has shut, so the gap of a flex parent no longer stays open under it, before it is first opened or after it closes.

- d2235e0: The `Combobox` and `MotionCombobox` trigger is now a `combobox`, as the docs said it was. A screen reader reads the name given through `popoverTrigger`'s `aria-label`, then the picks as its value. As a button, a trigger named "Region" hid the pick, and one with no name read only the pick. A test that found the trigger by the `button` role finds it by `combobox` now.

  In multiple mode the separator before the picks is drawn only when the trigger has `children` of its own, so a trigger without them no longer starts with a stray line.

  The list is never narrower than 8rem, so a short trigger no longer cuts off its item labels.

- d2235e0: `CommandDialog` and `MotionCommandDialog` are as tall as what they show, rather than a fixed 500px. A search that matched nothing left 374px of blank panel under its message, and a short list left the same under its last item. The top stays where the 500px panel opened, so the search does not move as results come and go, and the panel stops 1rem short of the bottom of the window. A height in `contentClassName` fixes it as before.
- d2235e0: `DialogContent` and `AlertDialogContent` ease out as they open, on the `expo` curve, where they eased in and out. They turn solid within four frames rather than eight, so the page under them, a button's label often, stops showing through their text almost at once, and the zoom from 95% is mostly done before their text can be read. Closing is unchanged.
- d2235e0: `DrawerContent` speeds up off the screen as it closes, over 200ms, where it eased out over 500ms and left its last strip at the edge for a third of a second. Its overlay fades at an even rate, over 300ms in and 200ms out, so the blur under it no longer switches on or off in a frame. Opening is unchanged.
- d2235e0: A drawer's overlay sits on the same layer as its content, as a dialog's and a sheet's do. It sat below anything on the page with a layer of its own, such as a sticky header, which stayed bright and undimmed while the drawer was open.
- d2235e0: An `AnimationIcon` slides in only when its own `expandIcon` button is hovered or focused. It answered any hovered `group` around the button, so a card with `group` showed every icon in it at once.
- d2235e0: `MotionCalendar` no longer springs in a second time inside a `MotionPopover` or `MotionDialog`: it rides the overlay's entrance. Its overshoot past full size no longer overflows the popover for a few frames, so no scrollbar flashes in it and a popover opened above its button no longer jumps.
- d2235e0: `PopoverContent`, `DropdownMenuContent`, `ContextMenuContent` and their submenus, plain and motion, keep 10px from the edge of the screen, as `SelectContent` does. A popup pushed back from past the edge used to stop against it, on a phone most often. `collisionPadding` sets another margin.
- d2235e0: `CommandShortcut` is as tall as the line it sits on, so a command row with a shortcut is no longer 4px taller than one without, and writes its keys at `text-xs`, a size under its item, as shadcn's does and the menus' shortcuts do. `Combobox` and `MotionCombobox` without a search name their list as their popover is named: by `aria-labelledby` given in `popoverContent`, or else by the trigger, which keeps an `id` given in `popoverTrigger`. The trigger's badges, a pick's label and the count the picks fold into, share one size and weight.
- d2235e0: The large badge has its vertical padding, which a class Tailwind never generated had left at zero. A calendar's days from the months either side are drawn at full muted strength, readable at 4.5:1. An alert's text column can shrink, so a long word or code in it wraps instead of widening the page. The upload toast's spinner stops under Reduce motion. Modal backdrops read `--overlay` and fall back to 50% black, so a theme can set them. In dark mode the destructive button fills with the red at 60%, as the badge does, so its white label stays readable now the dark red is lighter. A destructive alert's description is drawn in the full red, which its 90% shade had left at 4.17:1 on white.
- d2235e0: AccordionTrigger takes `level`, the heading level of its item's header, 3 by default. SidebarInset takes `asChild`, so a page that already has a main landmark can render it as another element. ChartContainer moves its `aria-label` onto the chart the keyboard reaches, and a chart given none is named by its series' labels. Below the `sm` breakpoint a carousel's previous and next buttons sit inside the slides, where a narrow screen still shows them. Checkboxes, radios, switches, slider thumbs and sidebar actions take taps across 24px through an invisible layer, and look as they did. A closed MotionSelect shows what is picked, as Select does; its trigger stayed empty until the list was opened, since it rendered none of its items while closed.
- d2235e0: A tab panel is a Tab stop only while nothing inside it can take focus, as the WAI-ARIA tabs pattern asks, so a panel holding a control no longer costs a second press. `MotionSelectTrigger` puts its tap scale on the trigger itself, where a wrapping element became an unnamed Tab stop before it.
- d2235e0: UI fixes from a component audit, each agreed one by one.

  - Badge icons are sized: 12px, or the icon's own `size-*` class (the `[&_svg]` selector was missing its colon). The icon size sizes the icon, not every child.
  - A badge reacts to hover only when it is a link, and its destructive text uses `text-destructive-foreground`.
  - The select trigger is 36px like the input and button, and the tab list is 36px too.
  - A disabled sidebar item shows its not-allowed cursor, and `SidebarRail` no longer submits the form around it.
  - Dialog, sheet, alert-dialog, drawer and card titles wrap into balanced lines (`text-balance`), and the dialog, drawer and card titles use `leading-tight` instead of `leading-none`, so a wrapped title has room between its lines.
  - `CommandInput`, and so the combobox's search field, is named after its placeholder unless given an `aria-label`; it had no accessible name.
  - Calendar days, page numbers and one-time-code slots use tabular digits, so numbers keep one width.
  - Buttons set `touch-manipulation`, so a double tap on a phone does not zoom the page.
  - An inactive tab brightens under the pointer, and the select trigger tints like an outline button.
  - Built-in labels are in Title Case: `Zoom In`, `Reset View`, `Lock the View`, `Open Fullscreen`, `Go to Next Page`, `More Pages`, `Next Slide`, `Command Palette`, `Resize Panels`, `Upload Progress`. A test or a selector matching the old text needs the new one.
  - `MotionAccordionContent` and its chevron follow Reduce motion; their own height and rotation tweens bypassed the motion presets.
  - The calendar's month and year lists show keyboard focus, and a day's `data-day` is its ISO date (`2026-03-14`) instead of a locale string, so the server and the browser agree. A selector built with `toLocaleDateString()` needs the ISO date.
  - `Kbd`, the four menu shortcuts and typography's inline code set `translate="no"`.
  - `CommandInput` turns off `autoComplete` and `spellCheck`; select, dropdown-menu, context-menu, menubar and command lists set `overscroll-contain`.
  - Buttons clear the iOS tap highlight; typography `h1` to `h4` and `EmptyTitle` balance their lines; a menubar trigger tints under the pointer.
  - The upload toast says `Uploading 3 files…` and the JSON editor's truncated preview ends in `…`.
  - A bottom drawer and a bottom sheet pad their bottom by the safe-area inset, so their last row clears a phone's home indicator.
  - Every motion component follows Reduce motion: the button, calendar, checkbox, collapsible, hover card, radio, separator, sidebar, switch, tabs, toggle group, toggle and tooltip went instant only through their presets, and their own springs and tweens kept moving. `MotionProgress` stops its pulse and shimmer.
  - The dialog and sheet close buttons are 24px targets. Dialogs, alert dialogs and sheets scroll content taller than the screen, and a popover stops at the space it has. A long tooltip wraps at 20rem.
  - The carousel is a named region, so its slides are announced. Tabs, the select trigger, toggle and slider thumb show a pointer like the button.
  - The select trigger and the one-time-code slots draw `aria-invalid`. A long combobox choice ends in an ellipsis.
  - `ScrollArea`'s viewport and the table's container take keyboard focus, so Safari users can scroll them; `ScrollArea` takes `focusable={false}` where the items take focus another way, as `CommandList` does.
  - Only a destructive alert is `role="alert"`; the others are `role="status"`. A test querying `getByRole('alert')` for a default alert needs `status`.
  - The breadcrumb landmark is named `Breadcrumb`.
  - `SonnerUpload` takes `labels` to translate its text, and the combobox takes `selectedText` for its "+3 Selected" badge; both keep their English defaults.
  - A multi-select combobox option's checkbox is `inert`, so it is no longer a control inside a control, and a separator with `role="none"` drops `aria-orientation`.
  - `pagination.tsx` and `sonner.chunks.tsx` are `'use client'`, so a Next.js server component can render them.
  - `Input` and `Textarea` draw the warning state from `data-warning` instead of `aria-warning`, which is not an ARIA attribute and which React warned about. Replace `aria-warning="true"` with `data-warning`.
  - A `Drawer` moves focus into itself when it opens, as a dialog does: it passes `autoFocus` to vaul, which turns it off by default. Pass `autoFocus={false}` for a drawer whose first control is a field, to keep a phone's keyboard down.
  - The command search field's bottom border takes the ring colour while it has focus.
  - In Windows High Contrast, a checked radio, the progress and slider fills, a pressed toggle, a selected calendar day and the motion switch keep their state in system colours, where their background alone vanished.
  - `Pagination` and `MotionPagination` take `locale`, which writes the pages `PaginationPages` draws in the locale's digits, Arabic-Indic for Arabic as the calendar does.
  - `Accordion` no longer sets a 400px minimum width, which pushed phones sideways, and the motion alert spaces its description as the plain one does.
  - An unchecked radio is outlined at about 3.8:1 against the page instead of filled in the border colour at 1.2:1, the motion switch's track takes the same outline, and the motion radio keeps its checked state in Windows High Contrast.
  - The button's focus ring is the full 2px ring with an offset that tabs and toggles draw, not 1px at half strength. Input, textarea, select, input group and the JSON editor show focus one way: the border and a faint ring.
  - The command search, the one-time-code slots and the JSON editor are 16px below `md`, so iOS no longer zooms the page when one takes focus.
  - `CollapsibleTrigger`, `SidebarMenuButton`, `SidebarGroupAction` and `SidebarMenuAction` default to `type="button"`, so they no longer submit a form they sit in.
  - The sidebar's Cmd/Ctrl+B shortcut stays quiet while focus is in a field or an editor.
  - The navigation menu slides its panel in from the side of the item it belongs to in RTL too.
  - A long value ends in an ellipsis instead of widening the select trigger. Tab lists and menubars scroll sideways inside their container instead of pushing a phone page.
  - Drawers and the preview-panel dialog measure the visible viewport (`dvh`). The hover card stops at the space it has and scrolls; a popover or hover card holding an arrow keeps no height limit, since its scroll would clip the arrow.
  - Dialogs and alert dialogs keep a 16px gutter on a phone and round corners at every size. The textarea grows up to 16rem, then scrolls.
  - `CheckboxGroup` merges a `className` into its layout, sets no margin of its own, and keeps square checkboxes with the class given through `defaults.checkbox`.
  - `Toaster` takes its theme from the page's `.dark` class when no next-themes `ThemeProvider` is mounted.
  - `Drawer` runs on `@gentleduck/primitives/drawer` instead of vaul, so it no longer pulls in vaul or Radix's dialog. Its classes read `data-direction` for vaul's `data-vaul-drawer-direction`, its enter and exit animations and the fill past its edge are classes now, and it exports `DrawerHandle`, a keyboard button with snap points, and `DrawerNestedRoot`.
  - `Drawer` no longer scales the page behind it unless asked: `shouldScaleBackground` defaults to `false`, as in vaul and the primitive. A transform makes the scaled element the containing block of every fixed element inside it, so scaling a page the window scrolls took its fixed header off the screen while the drawer was open and dropped it back as it closed. Pass `shouldScaleBackground` where the wrapper is an app shell or a frame no taller than the screen.
  - `MotionScrollArea` takes `focusable` and can be scrolled from the keyboard, as `ScrollArea` can; it had been left without the focusable viewport.
  - The checkbox tick settles on the library's easing instead of overshooting.
  - The destructive button fills at full strength (4.51:1 text contrast), and the destructive alert's text is lighter in dark mode (4.92:1).
  - Placeholders use an ellipsis (`Search…`, `Select item…`, `Uploading…`), decorative icons are `aria-hidden`, pagination uses `w-8`, and the preview panel cancels its pending frame on unmount.
  - The `Select` highlight slides from item to item under the pointer, as it did under the keyboard. A pointer crossing to the next item passes through the list, which the highlight took for leaving it, so it reappeared on each item instead of sliding there. It slides its width too.

- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [d2235e0]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [d2235e0]
  - @gentleduck/calendar@1.1.0
  - @gentleduck/primitives@1.1.0
  - @gentleduck/motion@1.2.0

## 1.0.0

### Major Changes

- 3390968: Every styled component is rebuilt on the reworked primitives and takes their new props. Coverage is 100%, and each prop a component's docs page lists has an example.

  **Added**

  - The dialog, sheet, alert dialog, context menu and menubar contents take `container`, so they portal into an element of your own, such as one carrying another theme.
  - Select draws one highlight that slides to each item taking focus. Command adds `CommandLoading`, `CommandStatus` and an exported `MotionCommandDialog`, with `useCommandState` and `fuzzyFilter`.
  - Checkbox takes `indeterminateIndicator`, calendar takes `weekStartDay`, `showWeekNumber`, `pageBehavior`, `unavailable`, `readOnly` and `invalid`, and accordion items take `onOpenChange`.
  - A dialog, sheet or alert dialog kept mounted with `forceMount` stays in the page while closed, its overlay letting presses through.

  **Breaking**

  - A checkbox given `checked` without `onCheckedChange` no longer moves on a click, and a subtask's `checked` in `CheckboxGroup` is where it starts.
  - Progress `value` is optional, with `null` indeterminate, and the fill sizes by `width`.
  - The hover card takes `openDelay` and `side` where it took `delayDuration` and `placement`, and `HoverCardPlacementContext` holds a side, never `undefined`.
  - `useCommandListContext` is gone; read the search with `useCommandSearch()`. The command input wrapper's slot is `command-input-wrapper`, and the combobox's props are a union on `type`.
  - `withMotion` takes `stagger` where it took `optionsFromProps`.
  - `AvatarImage` carries `data-slot="avatar-image"`, `Collapsible` carries a `dir` only when given one, and `InputOTPSeparator` drops `customIndicator`.
  - `ICalendarHeaderProps.adapter` is required, and the unused `_audio` folder is gone.

### Patch Changes

- Updated dependencies [3390968]
- Updated dependencies [3390968]
- Updated dependencies [3390968]
  - @gentleduck/calendar@1.0.0
  - @gentleduck/motion@1.1.0
  - @gentleduck/primitives@1.0.0

## 0.8.1

### Patch Changes

- 47f9fd3: `FieldDescription` is `text-xs` and, together with `FieldError`, tucks up against the label or control above it in a vertical `Field`. `FieldError` skips entries without a `message`: one message renders as plain text, several as a list, and none renders nothing, where an array of empty entries used to render an empty list.
- a6f949d: The `TooltipArrow`, `PopoverArrow`, `HoverCardArrow` and `DropdownMenuArrow` outline is 1px, like the content border it meets, and is drawn over the fill so the line sits on the curve instead of outside it. The fill comes from `--popover` directly, so the arrow no longer needs the `fill-popover` class.
- a592829: `Sidebar` and `MotionSidebar` sit at `z-5` instead of `z-10`. `SidebarInset` has `min-w-0`, so wide content such as a table scrolls inside it instead of pushing the page wider, and a hidden `SidebarGroupLabel` in icon mode no longer takes clicks. `Badge` size `sm` uses `.75rem` text. Chart tooltip and legend icons keep a `size-*` class you give them instead of being forced to the default size.

## 0.8.0

### Minor Changes

- 0c295e1: `CommandDialog` takes `title` and `description` for its screen-reader title and description, so they can be translated. They default to the English text it hard-coded before, `Command palette` and `Search for commands and navigation items`.
- 9075a3d: `PreviewPanel` and `MotionPreviewPanel` start locked: the wheel over a panel scrolls the page it sits in instead of zooming, and drag and pinch do nothing until the user presses the new lock button beside the zoom controls. The zoom buttons work either way. Pass `defaultLocked={false}` where the panel is the page's main content, and `lockText` and `unlockText` to translate the button. A new `actions` prop renders your own buttons in the toolbar before the zoom controls, and still renders with `showControls={false}`.

  `PreviewPanelDialog` puts its fullscreen button in that toolbar instead of over the bottom corner of the content, takes the same `defaultLocked`, `lockText` and `unlockText` for its inline panel, and opens the fullscreen panel unlocked.

  If a panel relied on the wheel zooming straight away, add `defaultLocked={false}`.

### Patch Changes

- 0f9c5b2: `Breadcrumb` keeps an `aria-label` you pass instead of overwriting it with `breadcrumb`, which stays the default. Its type drops the `separator` prop, which the component never read; if you passed one, remove it and pass `BreadcrumbSeparator` children as before.
- 4d66971: The `Button` and `MotionButton` loading spinner holds still when the user has asked for reduced motion (`motion-reduce:animate-none`).
- 678e0d2: `CommandList` caps the box that scrolls. The `max-h-75` limit and your `className` sat on the list inside the scroll area, so a long list spilled past the cap instead of scrolling; both now go on the viewport. The list also scrolls with the wheel and touch when it is portalled out of a modal, such as a combobox inside a dialog, where the modal's scroll lock used to swallow the gesture.
- 60d564c: `Input` is `h-9`, the height of the `Select` trigger, `Button` and `InputGroup` it sits beside in a form row or a button group; it was `h-8`. `Input`, `Textarea`, the `Select` and `MotionSelect` triggers and the default `Button` share one `shadow-xs`, where the select and button used `shadow-sm` and the input and textarea had none.

## 0.7.0

### Minor Changes

- 8d18fa6: Every component follows the direction set once with `DirectionProvider` or `<html dir>`. Physical sides (`left`/`right` on sheet, sidebar, toasts, and popups) mirror in RTL instead of staying put, arrows and chevrons flip where they point along the inline axis, and keyboard navigation in tabs, menubar, and calendar follows the visual order. Progress fills from the inline-start edge, charts keep their SVG labels anchored, carousel passes the direction to Embla, JSON stays LTR inside the JSON editor, and `Kbd` keeps key labels in typing order. Preview panel controls accept `zoomInText`, `zoomOutText`, and `resetText` for translated labels.
- 22e853d: Add `Typeset`, prose styles for rendered HTML and markdown such as docs pages, blog posts, and streamed AI replies. Wrap content in `<Typeset>` (or add the `typeset` class) and headings, lists, tables, code, and quotes get consistent sizes and spacing driven by three variables: `--typeset-size`, `--typeset-leading`, and `--typeset-flow`. Blocks only take a top margin, so streamed content never shifts what is already on screen. Opt a subtree out with `not-typeset`. The styles ship as `@gentleduck/registry-ui/typeset.css`.
- 27ffc5e: `TabsContent` takes `renderOnce`: the panel mounts the first time its tab opens and then stays mounted, hidden, so form input, scroll position, and fetched data survive tab switches. `forceMount` now keeps a panel mounted from the start, before its tab is ever opened. Kept panels get `display: none` and `aria-hidden`.

  By default an inactive panel now unmounts. Before, every panel stayed mounted after its first open no matter which props you passed. If you relied on that to keep state across tab switches, add `renderOnce`.

### Patch Changes

- 2f92193: Components share one motion language. Popups and dialogs set enter and exit durations with `animation-duration-*` (200ms in and 150ms out; 300ms and 200ms for dialogs and sheets) on the shared `--gentleduck-motion-ease`. Transitions name the properties they animate instead of `transition-all`, and the sidebar, accordion, and collapsible use the same easing. Motion popovers use `springBouncy`, alert dialogs `springStiff` for both overlay and content, and the motion sheet overlay `tweenSlow`.
- 33c4389: The `Command` shortcut docs use `mod+k`, which is Cmd on Mac and Ctrl elsewhere, instead of `ctrl+K`.
- ed5fb65: The navigation menu viewport measures its content before the first paint, so opening a menu no longer flashes an empty 0x0 box for a frame. The styled viewport also fades as it zooms in and out.
- c9fe51c: Tailwind classes use their v4 forms: `size-*` instead of matching `h-*`/`w-*` pairs, `outline-hidden` instead of `outline-none`, and `focus-visible:` rings on close buttons, so a mouse click no longer leaves a focus ring. Popover, tooltip, hover card, and dropdown menu set their border colour with a class instead of an inline style, and the slider thumb uses `bg-background` so it follows the theme.
- 8ed39e5: `ScrollArea` shows the native scrollbar again. The viewport hard-coded `scrollbar-none`, so content scrolled with no visible bar, and a `viewportClassName` could not bring it back. The bar now uses your global `::-webkit-scrollbar` styles; pass `viewportClassName="scrollbar-none"` to hide it.
- 1b0f91a: `SheetContent` renders its children before the close button, so the absolutely positioned button stays on top of full-bleed content and comes after it in tab order.
- Updated dependencies [ed5fb65]
- Updated dependencies [8d18fa6]
  - @gentleduck/primitives@0.5.0

## 0.6.2

### Patch Changes

- 65728a4: `MotionTableRow`, `MotionAlertTitle`, `MotionAlertDescription` and `MotionTypographyListItem` bring their own `LazyMotion`. They need no context from their motion root, so they can sit in the plain `Table`, `Alert` or list, where nothing loaded Motion's features and their entrance animation never ran.
- ee71f99: `toDirection` accepts only `ltr` and `rtl`. It checked `dir in DIRECTION_DICTIONARY`, which also matches keys inherited from `Object.prototype`, so `toDirection('toString')` returned `'toString'` as a direction.
- cafcba7: `unsafeHtml` takes priority over `children` whenever it is passed, as its docs say. `PreviewPanel`, `MotionPreviewPanel` and `PreviewPanelDialog` tested its truthiness, so `unsafeHtml=""` rendered `children` instead.

## 0.6.1

### Patch Changes

- bfa58d9: - Disabled and `aria-disabled` controls show a `cursor-not-allowed` cursor. They relied on `pointer-events-none` alone, which hid the cursor instead of showing that the control is disabled.
  - An icon inside a component can be resized with its own `size-*` class, without `!`. The components' default `[&_svg]:size-4` now steps aside when the icon carries a size.
  - The `Switch` thumb grows from the correct side in left-to-right layouts. Its transform origins were the right-to-left ones; they now follow the direction.
  - `PopoverArrow`'s props no longer reference the primitive's internal `Scope` type, which made declaration emit non-portable.
- Updated dependencies [1681854]
- Updated dependencies [bfa58d9]
  - @gentleduck/calendar@0.5.0
  - @gentleduck/primitives@0.4.0

## 0.6.0

### Minor Changes

- a157bae: Add styled arrow components for overlay components: `TooltipArrow`, `PopoverArrow`, `HoverCardArrow`, and `DropdownMenuArrow`. Arrows use a bezier curve SVG shape that seamlessly joins the content border, with border stroke on curved sides only via a two-path technique. Border color is customizable via `--tooltip-border-color`, `--popover-border-color`, `--hover-card-border-color`, and `--dropdown-menu-border-color` CSS custom properties on the respective content elements. Also fixes `overflow-hidden` removal from content containers so arrows are not clipped, adds `relative` positioning for correct arrow animation, and restructures `DropdownMenuContent` with an inner scrollable wrapper to decouple overflow from the arrow's containing block.

## 0.5.0

### Minor Changes

- 95638de: Audit-driven refactor across all 15 public packages. Closes type holes, hardens security boundaries, eliminates dead code, and dedups duplicated patterns.

  **Highlights**

  - `duck-docs` — CompiledMdxBody branded type gates `new Function(body)`; sanitizeSvg covers SMIL, unquoted javascript: URIs, nested script, CSS url(), bare iframe; code-preview tag + attr allowlists
  - `duck-registry-build` — safe-path containment at every fs sink; per-phase Zod cache schemas; JSON.stringify in generated TSX; cache manifest rejection on tamper
  - `duck-cli` — install pipeline path containment unified across add/init/update; env-var allowlist contract reconciled with one-time warning; aliases.ui regex validation
  - `duck-primitives` — `observe-element-rect` rAF loop guard (no leak when empty); `compose-ref` useCallback memo fix; popper forwardRef restored for R18 peer compat
  - `duck-hooks` — `useDebounce` is now a real hook (stable identity, unmount cleanup); `useStableId` delegates to React.useId (SSR-safe); `scheduleTransitionTimeout` rename strips two `useHookAtTopLevel` lint suppressions
  - `duck-lazy` — spread order fix restores the lazy swap; `next/image` moved behind `/lazy-image-next` subpath so non-Next consumers don't pull the peer
  - `duck-vim` — single document listener fans out to chord matcher + sequence manager; canonical modifier order; `requireReset` auto-clears for chord bindings; all three hook dep arrays corrected
  - `duck-variants` — `Props<T, D>` makes defaulted variant keys optional and non-defaulted required; bounded `preludeCache` LRU; second-layer `filter2` set eliminates last clone in hot path
  - `duck-ttest` — `predictates/` renamed to `predicates/`, twin dirs deleted, type-utility duplicates reconciled to canonical sources, `IsVoid` actually distinguishes void from undefined now
  - `duck-calendar` — `./*` wildcard export removed; falsy-zero `weekStartDay: 0` (Sunday) bug fixed; Gregorian helpers extracted; Hebrew `addMonths` uses Metonic cycle
  - `duck-libs` — `cnMemo` bounded LRU; `filteredObject` rejects typo keys at compile time; `parseDate` rejects ambiguous one-token inputs
  - `duck-query` — single AnyReq boundary cast replaces 14 `as any`; param regex escape; throws on unresolved `:tokens`
  - `registers` — schema tightened (`z.any()` removed); ~1000 LoC of identical block-registry boilerplate replaced with builders
  - `registry-ui` — `_audio` / `_upload` (~1.1K LoC) deleted; `motion-shell` HOC + `withMotion` collapses simple motion clones; `toDirection()` narrower replaces 52 `as IDirection.Kind` casts; chart `CSS_NAMED_COLORS` finite allowlist
  - `duck-motion` — refcounted body `pointer-events` ownership; easing/blur/duration token dedup; half of public exports were unused and removed

  Tests: 3133+ across the monorepo, all green. Type-checks clean across every project. No commits skipped hooks.

### Patch Changes

- Updated dependencies [95638de]
  - @gentleduck/libs@1.0.0
  - @gentleduck/variants@1.0.0
  - @gentleduck/motion@1.0.0
  - @gentleduck/primitives@0.3.0
  - @gentleduck/hooks@1.0.0
  - @gentleduck/vim@0.3.0
  - @gentleduck/calendar@0.4.0

## 0.4.4

### Patch Changes

- 95dbbce: Standardize README headers across all packages: centered logo, h1, tagline, nav links, and npm badges (matching the @duck-md template). Replace per-repo `*.gentleduck.org` subdomain refs with path-based `gentleduck.org/duck-<name>` URLs. No runtime code changes.

## 0.4.3

### Patch Changes

- 918b34c: Strip `workspace:*` and `catalog:` protocol tokens from `devDependencies`/`dependencies`/`peerDependencies` of every public package before `changeset publish`. Previously published artifacts leaked these tokens into npm metadata, which broke strict resolvers (bun, deno) for downstream consumers. Adds `scripts/clean-publish.ts` and wires it into the root `release` script with a `git checkout` restore step so source remains workspace-friendly.

## 0.4.2

### Patch Changes

- b4706d3: Replace `workspace:*` deps in published `dependencies` and `peerDependencies` with explicit semver. Previous publishes leaked `workspace:*` to the npm tarball, breaking `bun install` for downstream consumers (`error: Workspace dependency "@gentleduck/calendar" not found`).

## 0.4.1

### Patch Changes

- Updated dependencies [df57671]
  - @gentleduck/primitives@0.2.11

## 0.4.0

### Minor Changes

- 7d6fb7b: Motion: export IDuckMotion namespace, add token presets, stagger utility, and exit-transition context. Shortcut and registry-ui gain motion library integration with dialog animations and MotionBadge preset.

### Patch Changes

- Updated dependencies [7d6fb7b]
- Updated dependencies [7d6fb7b]
- Updated dependencies [7d6fb7b]
  - @gentleduck/motion@0.3.0
  - @gentleduck/calendar@0.3.0
  - @gentleduck/hooks@0.2.0
  - @gentleduck/libs@0.2.0
  - @gentleduck/vim@0.2.0
  - @gentleduck/primitives@0.2.10
  - @gentleduck/variants@0.1.22

## 0.3.3

### Patch Changes

- 0f4f2e2: Performance pass across all Motion components. Extracted inline useMotionPreset option objects to module-level constants. Memoized context provider values in Accordion, Tabs, ToggleGroup, and Collapsible. Extracted inline animate and transition literals to constants in Switch, Tabs, and Progress. Memoized event handlers with useCallback. Converted 47 wildcard barrel exports to named exports for tree-shaking. Migrated all 41 component files from string-based preset lookups to direct preset object imports. Fixed stale event handler closure in CollapsibleTrigger. Fixed MotionSelectTrigger to use LazyMotion plus m.div instead of the heavy motion.div root import. Added sideEffects false to package.json.
- Updated dependencies [0f4f2e2]
  - @gentleduck/motion@0.2.0

## 0.3.2

### Patch Changes

- Updated dependencies [32d0136]
  - @gentleduck/calendar@0.2.1

## 0.3.1

### Patch Changes

- Updated dependencies [58d1c61]
  - @gentleduck/calendar@0.2.0

## 0.3.0

### Minor Changes

- 3ee8b3a: feat: add AI documentation chat and command menu enhancements

  @gentleduck/docs:

  - Add useAIChat hook for streaming AI chat with rAF-batched updates
  - Add AIChatPanel component with markdown rendering, shiki syntax highlighting, and dynamic props
  - Add AI toggle mode to CommandMenu with auto-switch on empty search results
  - Add react-markdown and shiki as optional peer dependencies

  @gentleduck/registry-ui:

  - Add hideClose prop to DialogContent to conditionally hide the close button
  - Add children prop to CommandInput for rendering extra elements in the input wrapper
  - Add contentClassName prop to CommandDialog for dynamic dialog sizing

## 0.2.12

### Patch Changes

- 0fd319f: Update carousel, pagination, and sidebar components with tests and fixes.

## 0.2.11

### Patch Changes

- 3b33efe: Remove select-none from accordion content so users can select and copy text inside accordion panels.

## 0.2.10

### Patch Changes

- 74f5628: Remove whitespace-nowrap from accordion trigger to allow text wrapping on smaller screens.

## 0.2.9

### Patch Changes

- 80f8c4c: Fix declaration output for shared docs and registry UI components so consumer apps keep valid props during production typechecking.

## 0.2.8

### Patch Changes

- e7ee580: fix(registry-ui): replace workspace:\* dependencies with published npm versions

  The published package had `workspace:*` references that broke any consumer's install.

## 0.2.6

### Patch Changes

- 2b6e8d0: Resolve all biome lint warnings, improve type safety, and add test coverage across the monorepo.
- Updated dependencies [2b6e8d0]
  - @gentleduck/primitives@0.2.5
  - @gentleduck/variants@0.1.20
  - @gentleduck/hooks@0.1.12
  - @gentleduck/motion@0.1.17
  - @gentleduck/libs@0.1.15
  - @gentleduck/vim@0.1.16

## 0.2.5

### Patch Changes

- fix(search): disable primitive's built-in filter when using custom lunr search

  The command menu had two competing filtering systems: lunr-based search and the primitive's
  substring filter. The primitive's filter was hiding items via `el.hidden = true` even when
  lunr correctly found them, causing search results to not appear. Added `shouldFilter` prop
  to the Command primitive to allow disabling the built-in filter.

- Updated dependencies
  - @gentleduck/primitives@0.2.4

## 0.2.4

### Patch Changes

- ba8a6f3: fix: update resizable components to react-resizable-panels v4 API

  Replace deprecated ref with panelRef across resizable component and
  examples to align with react-resizable-panels v4.

## 0.2.3

### Patch Changes

- 7c2aa88: Update dependencies and publish unpublished packages
- Updated dependencies [7c2aa88]
  - @gentleduck/hooks@0.1.11
  - @gentleduck/libs@0.1.14
  - @gentleduck/motion@0.1.16
  - @gentleduck/primitives@0.2.3
  - @gentleduck/variants@0.1.19
  - @gentleduck/vim@0.1.15

## 0.2.2

### Patch Changes

- c9bbef8: Documentation and style updates.
- Updated dependencies [c9bbef8]
  - @gentleduck/hooks@0.1.10
  - @gentleduck/libs@0.1.13
  - @gentleduck/motion@0.1.15
  - @gentleduck/primitives@0.2.2
  - @gentleduck/variants@0.1.18
  - @gentleduck/vim@0.1.14

## 0.2.1

### Patch Changes

- ad86755: Migrate all UI components to new duck-primitives, add RTL support, and update component styles.

  **Features:**

  - Migrate all registry-ui components to new duck-primitives module
  - Add RTL support with CSS logical properties across components
  - Add AnimVariants for consistent animation behavior
  - Rewrite alert-dialog to use new primitives
  - Rewrite sheet to use new dialog-based primitives
  - Rewrite menubar to use new menubar primitives
  - Switch preview index to next/dynamic SSR entries

  **Fixes:**

  - Fix dialog and popover styles for Tailwind CSS v4 compatibility
  - Fix select to manage its own open state
  - Fix popover width and update calendar/date-picker examples
  - Disable SSR for dynamic preview components

- Updated dependencies [ad86755]
  - @gentleduck/primitives@0.2.1
  - @gentleduck/hooks@0.1.9
  - @gentleduck/libs@0.1.12
  - @gentleduck/variants@0.1.17
  - @gentleduck/motion@0.1.14
  - @gentleduck/vim@0.1.13

## 0.2.0

### Minor Changes

- 36f9364: Add json-editor component with inline, sheet, and popover editing modes for JSON data with validation. Includes registry entries and three example demos.

### Patch Changes

- d46534e: Upgrade recharts peer dependency from v2 to v3.7.0 with updated chart component types.
- Updated dependencies [36f9364]
  - @gentleduck/primitives@0.2.0

## 0.1.17

### Patch Changes

- Updated dependencies [4f93768]
  - @gentleduck/primitives@0.1.45

## 0.1.16

### Patch Changes

- Updated dependencies [d0a2c1d]
- Updated dependencies [d0a2c1d]
  - @gentleduck/primitives@0.1.44

## 0.1.15

### Patch Changes

- Updated dependencies [45ec82f]
  - @gentleduck/primitives@0.1.43

## 0.1.14

### Patch Changes

- Updated dependencies [cd47e32]
  - @gentleduck/primitives@0.1.42

## 0.1.13

### Patch Changes

- df94032: Initial public release of styled UI component wrappers for duck-primitives with Tailwind CSS styling and registry infrastructure.
