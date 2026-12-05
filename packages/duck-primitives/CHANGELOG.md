# @gentleduck/primitives

## 1.1.0

### Minor Changes

- d2235e0: `minDays` and `maxDays` hold a range to a length, ends included, and `maxDays` caps how many days `multi` picks. A day a press would break either on is out of reach: it carries `data-out-of-reach` and `aria-disabled`, the highlight passes over it, and a press on it is refused aloud. While a range is open, the days past the booked day nearest its start are out of reach the same way, since no range can run through an `unavailable` day. A stay of three nights or a week at most had to be checked after the pick and the pick thrown away, and a stay across a booked day was refused only once pressed, with nothing on the grid saying which days would do.

  A list of `unavailable` days is searched for the one nearest a range's start rather than walked to day by day, so a range left open years back costs a month no more than one opened in it, where a list took 2 ms a month twenty years back. A function is still asked day by day, once rather than twice.

  While a range is open, the range a press on the focused day would close is drawn before the press, its new days marked `data-preview`, so the pointer or the keys show where the range will end. `aria-selected` stays the selection's, so a screen reader reads only what is picked.

  With no direction given, the calendar takes it from the script its locale is written in, read by the new `getLocaleDirection`, so an Arabic calendar lays out right to left on a left-to-right page, where it followed the page and ran its Arabic names left to right. Pass `dir="ltr"` to keep a calendar left to right.

  `Calendar` and `MotionCalendar` take `minDays` and `maxDays`, and a day out of reach inside a range's band fades only its number, so the band runs through it unbroken.

- f760ef3: The accordion's defaults favour the reader. A single accordion collapses by default, so pressing the open item closes it; pass `collapsible={false}` to keep one item open. Closed content stays in the page as `hidden="until-found"` by default, so the browser's find-in-page opens the item holding a match; pass `hiddenUntilFound={false}` to unmount it, as before. Hidden content is never measured, so a page of closed items lays out once rather than once per item. `forceMount` still leaves closed content's visibility to the page. registry-ui's `Accordion` follows both, and its examples drop the props that now restate them.
- f760ef3: A new `Highlight` part, one element under a list's items that slides to the item the pointer is over or the keyboard is on, with `Select.Highlight` over the options and `Calendar.Highlight` over the days and the month and year cells.

  `Calendar.Grid` moves between months as `NavigationMenu.Content` does: it keeps the month leaving, inert, until its exit animation ends, and marks each month's weeks, now a `role="rowgroup"` page, with `data-motion`. A new `Calendar.Viewport` writes the size of what it shows as `--gentleduck-calendar-viewport-width` and `-height`, as `NavigationMenu.Viewport` does, so the calendar can resize smoothly. `Calendar.Grid` takes `renderWeekday`, and `useCalendarContext` is exported for parts of your own.

  `Calendar.Day` numbers its day in the calendar its adapter keeps, in the locale's digits, and week numbers take the locale's digits too. It showed the Gregorian day of the month, so a Persian, Islamic or Hebrew month began on whatever day of the Gregorian month it fell. The weekday headings keep all seven when narrow names repeat, as S and T do in English.

- f760ef3: A read-only calendar's pointer no longer moves focus or the highlight, and a press leaves focus where it was. A press on a day it could not pick left the highlight parked on that day, a grey mark that read as half a pick. `Highlight` takes `pointer`, which turned off makes it follow focus alone.

  The calendar root writes its locale as `lang`, so a screen reader reads the month and weekday names in their language. CSS lowered for older browsers, as Bun and Lightning CSS lower `inset-inline-start`, reads the direction off `lang`, so a right-to-left calendar laid its page buttons out left to right, both chevrons pointing in.

- f760ef3: `Popper.Content` takes `fallbackAxisSide`, `'none'` by default. Set to `'end'` or `'start'`, content with no room on its side or the opposite one tries the two sides across from them, rather than running off the screen. `ContextMenu.Content` sets it to `'end'`, so a menu opened in the middle of a phone opens below the pointer. Content with no arrow that a shift moved to fit grows from its anchor, where it grew from the corner or middle it would have had unshifted. A menu item takes the release of a press only once the pointer has moved onto it, so the press that opened a menu, let go at once, no longer chooses the item that opened or slid in under the pointer.

  Every submenu sets `fallbackAxisSide` to `'end'` too, so a submenu with no room on either side of its row, as on a phone, opens below the row rather than off the screen.

- f760ef3: Adds `@gentleduck/primitives/drawer`: vaul's drawer, which is no longer maintained, ported onto this library's Dialog. It keeps vaul's parts and props (`Root`, `NestedRoot`, `Trigger`, `Portal`, `Overlay`, `Content`, `Handle`, `Close`, `Title`, `Description`; snap points, nesting, a scaled page, `handleOnly`, the on-screen keyboard) and its feel, and adds `start` and `end` directions. Focus, scroll lock, layers and modality are the Dialog's, so a drawer that is not modal never traps focus, hides the page or blocks it. It injects no stylesheet and never moves the body. The handle is a keyboard button when there are snap points. Fixes carried over from vaul's open issues: a controlled drawer reports every change and `onAnimationEnd` fires for prop-driven opens and closes; a nested drawer opened through `open` stacks; a drag from a field, a slider or a portalled child never moves the drawer; a drawer that cannot be dismissed stops at its first snap point; the keyboard handling ignores transient iOS heights and fields outside the drawer. Coming from vaul: `data-vaul-drawer-direction` is `data-direction`, `disablePreventScroll` and `preventScrollRestoration` are gone, and `autoFocus` defaults to true.
- f760ef3: `DropdownMenu`, `ContextMenu` and `Menubar` take a `Highlight` part, the shared `Highlight` over their items, a submenu's trigger among them, rendered in each content. `Command.Highlight` is the same in a new `active` mode: given a selector for the item the list marks as active, `Highlight` sits on that item and follows it, rather than the pointer and focus, for a list whose focus stays in its input. It is an `li`, as `Command.List` is a `ul`. `Highlight` also passes over an item with `hidden`, and once the item it sat on is gone, as when a search matches nothing, it shrinks to nothing where the list starts, with `data-instant` so it does not slide there, rather than hang under the empty list and give it a scrollbar. Each `Highlight` keeps to its own list's items, so a submenu's pointer and focus move only the submenu's, and an item marked `aria-expanded="true"` keeps it while what it opened is open: a sub-trigger stays lit while the pointer crosses the menu into its submenu and while the pointer or focus is inside.
- d2235e0: The highlight under a list's items takes the `data-variant` of the item it is on, so a list can colour it per item.

  The highlight in a dropdown or context menu turns red as it slides under a destructive `DropdownMenuItem` or `ContextMenuItem`, and grey again as it leaves, where it stayed the same grey as under the items beside it. Both items read their classes from a cva in their module's constants, `dropdownMenuItemVariants` and `contextMenuItemVariants`, with the same `destructive` classes, so one list of row actions looks the same drawn as either menu. `Button` takes `variant="destructiveGhost"`: red text on no background until a hover tints it, for a delete repeated on every row.

### Patch Changes

- f760ef3: Changing a controlled accordion's value no longer rewrites `hidden` on every closed item. Each closed item left the layout and joined it again, so the next item's measurement laid out the page once per accordion: a hundred accordions laid out 101 times in one update, and now lay out twice. The accordion's parts also render their element themselves, and the root and each item provide their context without a provider component, so an accordion of five items is 70 nodes in React's tree where it was 97. Updating a hundred accordions runs about a third less script, unmounting them about a fifth less, and mounting them about a tenth less. Its bundle also leaves out the `Primitive` components it no longer renders, so it stays the size it was.
- f760ef3: An accordion item pressed again mid-animation turns around from the size it had reached. It used to start the other animation from its first frame, so an item reopened while closing snapped shut first, and one closed while opening snapped fully open. A nested accordion's tall outer item showed it most. Closed content also no longer replays its close animation once it is hidden.
- f760ef3: `AvatarFallback` waits out `delayMs` again for a new photo once the last one showed, so a photo that replaces another and loads fast never flashes the fallback. It showed at once, since its delay had run out on the first photo. A fallback already showing stays while the next photo loads.
- f760ef3: `Avatar`, `AvatarImage` and `AvatarFallback` render their element themselves, and `Avatar` provides its context without a provider component, so an avatar and its fallback are five nodes in React's tree where they were eight. Mounting or updating a hundred avatars runs about a fifth less script. Its bundle also leaves out the `Primitive` components it no longer renders, which were about a twentieth of it.
- f760ef3: `Command.Group` hides itself when it mounts after the list with no item in it, as a group rendered only once a search comes back does. Its heading no longer shows under "nothing found" until something else in the list changes.
- f760ef3: A command list's empty state and status render in a slot just before the listbox instead of inside it, since a listbox may hold only options and groups. They keep their status role and their place on screen, and the list renders no more often than before.
- f760ef3: A drawer swiped closed leaves at the speed the finger let go at, as an iOS sheet does, rather than slowing as the finger lifts. It takes between 150ms and 200ms, and its overlay fades over the same time.
- f760ef3: A dialog, popover, menu or select puts its focus guards on the page only while it is open, so one kept mounted while closed no longer leaves two invisible Tab stops at the start and end of the page. `useFocusGuards` takes an `enabled` flag.

  A dialog's overlay takes the pointer only while the dialog is open. Kept mounted while closed, it had covered the whole page invisibly and caught every click.

- f760ef3: The pagination triggers' default names are in Title Case: `First Page`, `Previous Page`, `Next Page`, `Last Page`, to match the built-in labels in `@gentleduck/registry-ui`. The pagination landmark's default name is `Pagination`. An open popover with no `PopoverTitle` and no `aria-label` is named by its trigger, which now carries an id. While `CommandLoading` is shown, the command list carries `aria-busy="true"`. `FocusScope` takes `active`: turning it on moves focus in and turning it off returns it, as mounting and unmounting do, so dialog and popover content kept mounted with `forceMount` takes focus when it opens and gives it back when it closes. Ordinary content now returns focus as it starts closing, not after its exit animation. Menu and select content do the same, so a motion select or menu, kept mounted through its exit animation, returns focus to its trigger. `TooltipTrigger` and `NavigationMenuTrigger` default to `type="button"` unless given through `asChild`, so neither submits a form it sits in. A `FocusScope` switched on with focus still inside it from its last opening keeps returning focus to where that opening started, so a menu kept mounted no longer sends focus nowhere after an outside press and a reopening. A test or a selector matching the old text needs the new one.
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
- Updated dependencies [d2235e0]
- Updated dependencies [f760ef3]
- Updated dependencies [f760ef3]
  - @gentleduck/calendar@1.1.0

## 1.0.0

### Major Changes

- 3390968: Every primitive is reworked. Each passes the Radix tests it ports and the cases of Base UI, Ark UI, Headless UI, React Aria, cmdk, vaul, react-day-picker and input-otp that apply to it, renders less, and has a README saying where it differs from Radix and listing each fix with the test that proves it. Coverage is 100%.

  **Added**

  - Accordion: `onOpenChange` on an item, `hiddenUntilFound`, `Header` and `Indicator` parts, and `disabled`, `loop` and `onFocusChange` on the root.
  - Dialog, Alert Dialog and Sheet: nested dialogs, `initialFocus` and `finalFocus`, and a ref as the portal's `container`. Popover takes the same focus targets, and `Title` and `Description` parts.
  - Menus: `closeOnSelect` and `closeParentOnEsc`, a controlled context menu `open`, and a vertical, disabled or modal menubar.
  - Select: `multiple`, `items` as data, an empty item value that clears, a function child on `Value`, and PageUp and PageDown.
  - Slider: `largeStep`, `Slider.Value`, `preserveThumbOrder` and `index`. Radio group: `readOnly`, `form`, and `aria-disabled` on a disabled group. Input OTP: `autoSubmit`, `autoFocus` and `HiddenInput`.
  - Tooltip: `closeDelay` and `disabled`. Hover card: `disabled`. Navigation menu: `activationMode`, `closeDelay` and `closeOnSelect` on a link.
  - Command: `loop`, `keywords`, `filter`, `fuzzyFilter`, `limit`, `virtual`, a controlled highlight, `Command.Status` and `Command.Loading`. Pagination tracks its own page.
  - Popper mirrors its physical sides right to left and takes `shiftCrossAxis`, `anchor` and `updateOnScroll`. `useDismissableLayer`, `useRovingFocusGroup` and `useRovingFocusItem` give a part the layer or the group without an element of their own.

  **Breaking**

  - Parts below a root write no `dir` they were not given; a `dir` on the root lands on the content. Element types drop their component prefix, as `IDialog.ContentElement` and `IMenu.ItemElement`.
  - Triggers name their content in `aria-controls` only while it is open.
  - Slot throws on a text child and joins `className` without tailwind-merge. `Mount` loses `renderOnce`, and Presence leaves at once where `getAnimations()` is missing.
  - Roving focus drops `Collection` and its hooks. A radio group's `onValueChange` takes `string | null`, and a toggle group's role is `radiogroup` or `toolbar`.
  - A single accordion is not collapsible by default, and progress `value` is optional, with `null` indeterminate.
  - Input OTP takes a digit or a letter by default and its root needs an `aria-label`. A slider or select change made through `value` dispatches a change that does not bubble.
  - Dialog Title and Description sit inside Content, and tooltip content renders its children once.
  - Menubar's `h` and `l` no longer move between menus, and `Menubar.Content` drops `trapFocus`, `disableOutsidePointerEvents` and `disableOutsideScroll`. A submenu takes `forceMount` only from its own prop or portal.
  - The navigation menu's viewport variables are `--gentleduck-navigation-menu-viewport-width` and `-height`.
  - The command routes Enter through its root, its context drops its selected-item fields, and Ctrl+N, P, J and K move the highlight unless `vimBindings` is false.

### Patch Changes

- Updated dependencies [3390968]
  - @gentleduck/calendar@1.0.0

## 0.5.1

### Patch Changes

- 883ad98: `SelectValue` shows its placeholder again when the value clears, and shows string children given while an item is picked. `SelectItemText` portals the picked item's text into the value span, and React wrote a lone string child into that text node, so the string left with the item and the trigger went blank.

## 0.5.0

### Minor Changes

- 8d18fa6: Set the direction once and every primitive follows it. `useDirection` now falls back to `<html dir>` (and updates when it changes) after the `dir` prop and the nearest `DirectionProvider`, and `DirectionProvider` renders its wrapper with `display: contents` so it no longer affects layout.

  Popper `side="left"` and `side="right"` now mirror in RTL, like every other physical side, so tooltips, popovers, hover cards, and menus open toward the same edge they would in LTR. Callers that flipped `side` themselves for RTL should drop that, or the side flips twice. Submenus always pass `side="right"` and let the popper mirror it, the transform origin follows Floating UI's RTL alignment, menubar arrow keys follow the visual order, and a `dir` passed to `DialogContent` or `DialogOverlay` overrides the root's.

### Patch Changes

- ed5fb65: The navigation menu viewport measures its content before the first paint, so opening a menu no longer flashes an empty 0x0 box for a frame. The styled viewport also fades as it zooms in and out.

## 0.4.0

### Minor Changes

- bfa58d9: Add `shiftCrossAxis` to `PopperContent`. When `true`, collision shifting also corrects along the side's own axis (vertically for `top` and `bottom` placements), not just along the alignment axis. It defaults to `false`, so existing placements do not move.

### Patch Changes

- Updated dependencies [1681854]
  - @gentleduck/calendar@0.5.0

## 0.3.1

### Patch Changes

- a157bae: Fix arrow base component to use smooth bezier curve path instead of polygon. Correct `TooltipArrow` and `PopoverArrow` to use `PopperArrow` primitive instead of `PopperAnchor` (was rendering invisible). Fix `asChild` propagation to `Primitive.svg` that caused SVG to become a Slot and eject children.

## 0.3.0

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
  - @gentleduck/calendar@0.4.0

## 0.2.14

### Patch Changes

- 95dbbce: Standardize README headers across all packages: centered logo, h1, tagline, nav links, and npm badges (matching the @duck-md template). Replace per-repo `*.gentleduck.org` subdomain refs with path-based `gentleduck.org/duck-<name>` URLs. No runtime code changes.

## 0.2.13

### Patch Changes

- 918b34c: Strip `workspace:*` and `catalog:` protocol tokens from `devDependencies`/`dependencies`/`peerDependencies` of every public package before `changeset publish`. Previously published artifacts leaked these tokens into npm metadata, which broke strict resolvers (bun, deno) for downstream consumers. Adds `scripts/clean-publish.ts` and wires it into the root `release` script with a `git checkout` restore step so source remains workspace-friendly.

## 0.2.12

### Patch Changes

- b4706d3: Replace `workspace:*` deps in published `dependencies` and `peerDependencies` with explicit semver. Previous publishes leaked `workspace:*` to the npm tarball, breaking `bun install` for downstream consumers (`error: Workspace dependency "@gentleduck/calendar" not found`).

## 0.2.11

### Patch Changes

- df57671: fix(slot): use cn() with twMerge in mergeProps for className resolution

  Raw string join caused conflicting Tailwind utilities (e.g. `inline-flex` vs `flex`, `gap-1` vs `gap-2`) to both appear in the final className, producing non-deterministic CSS and hydration mismatches when Slot clones client components like Next.js Link.

## 0.2.10

### Patch Changes

- 7d6fb7b: Align tsconfig shared configs, fix TS strict mode errors (exactOptionalPropertyTypes, verbatimModuleSyntax), align package.json deps to catalog refs, apply biome lint fixes.
- Updated dependencies [7d6fb7b]
  - @gentleduck/calendar@0.3.0

## 0.2.9

### Patch Changes

- 5136398: fix: popover and tooltip arrow components now use PopperArrow instead of PopperAnchor, fixing positioning when arrows are present
- Updated dependencies [32d0136]
  - @gentleduck/calendar@0.2.1

## 0.2.8

### Patch Changes

- 76e824b: fix: presence animation interrupt, breadcrumb keys, theme hydration, nested buttons

  - Presence: cancel in-flight exit animation on re-mount to prevent stale animationend from unmounting re-opened content
  - Breadcrumb: move key from BreadcrumbItem to Fragment (React key warning)
  - ModeSwitcher: use stable aria-label until mounted to prevent hydration mismatch
  - PopoverTrigger: add asChild to calendar-7 and combobox-7 to prevent nested buttons

## 0.2.7

### Patch Changes

- Updated dependencies [58d1c61]
  - @gentleduck/calendar@0.2.0

## 0.2.6

### Patch Changes

- 6f0e067: Standardize package exports to use explicit named exports, add `sideEffects` field and `types` export entries to package.json, and annotate internal APIs with `@internal` JSDoc tags.

## 0.2.5

### Patch Changes

- 2b6e8d0: Resolve all biome lint warnings, improve type safety, and add test coverage across the monorepo.

## 0.2.4

### Patch Changes

- fix(search): disable primitive's built-in filter when using custom lunr search

  The command menu had two competing filtering systems: lunr-based search and the primitive's
  substring filter. The primitive's filter was hiding items via `el.hidden = true` even when
  lunr correctly found them, causing search results to not appear. Added `shouldFilter` prop
  to the Command primitive to allow disabling the built-in filter.

## 0.2.3

### Patch Changes

- 7c2aa88: Update dependencies and publish unpublished packages

## 0.2.2

### Patch Changes

- c9bbef8: Documentation and style updates.

## 0.2.1

### Patch Changes

- ad86755: Add 15+ new headless primitive components, full RTL/direction support, and major architecture overhaul.

  **New Primitives:**

  - Add dialog, alert-dialog, tooltip, popover, hover-card with individual file splitting
  - Add popper positioning primitive with CSS variable-based placement
  - Add focus-scope and dismissable-layer for overlay management
  - Add menu, context-menu, and menubar primitives with roving-focus navigation
  - Add progress primitive with split file structure
  - Add command primitive with keyboard-driven list navigation
  - Add toggle, toggle-group, and radio-group primitives
  - Add avatar primitive with composition API and AvatarGroup support
  - Add input-otp primitive module
  - Add pagination primitive

  **RTL / Direction Support:**

  - Add shared direction API with DirectionProvider DOM wrapper
  - Pass dir prop from context to all exported primitive components
  - Add dir prop to Dialog, Popover, HoverCard, and Tooltip
  - Fix select RTL support with logical CSS positioning

  **Architecture:**

  - Add slot composition system for flexible component rendering
  - Add shared hooks library (useControllableState, useCallbackRef, useComposedRefs)
  - Add shared lib utilities (composeEventHandlers, createContext)
  - Add primitive element wrappers and utility primitives (Presence, Portal, VisuallyHidden)
  - Reorganize file structure with data-slot attributes throughout
  - Extract shared list-navigation logic for Select and Command

  **Fixes:**

  - Fix radio-group arrow-key navigation sync with checked state
  - Fix select value text duplication on item click
  - Narrow avatar src type to string for TypeScript compatibility
  - Fix CSS variable typos in popper content
  - Fix internal registry source path and build types

## 0.2.0

### Minor Changes

- 36f9364: Add dynamic z-index layering system (`useDynamicLayer`) for correct stacking of nested overlays. Integrate into dialog, popover, sheet, and tooltip primitives. Fix scrollbar lock to use reference counting so concurrent overlays don't unlock prematurely.

## 0.1.45

### Patch Changes

- 4f93768: Fix compatibility with duck-gen output format and resolve build issues with generated component wrappers.

## 0.1.44

### Patch Changes

- d0a2c1d: Fix tooltip primitive behavior by removing click-toggle on the trigger.
- d0a2c1d: Add `disabled` option for focus management in `Tooltip.Content` to prevent focus trapping when tooltip is used as a passive hint.

## 0.1.43

### Patch Changes

- 45ec82f: Fix context menu positioning and event propagation to prevent menu from appearing at incorrect coordinates on right-click.

## 0.1.42

### Patch Changes

- cd47e32: Fix overlay dismiss behavior when clicking outside nested dialog/popover stacks.

## 0.1.41

### Patch Changes

- Fix scroll lock edge case where rapid open/close cycles could leave the body in a locked state.

## 0.1.1

### Patch Changes

- Initial public release of @gentleduck/primitives headless component library.
