# Alert Dialog

A modal dialog that asks for a choice and does not close on a press outside.

| Part | Where |
|---|---|
| Primitive | `@gentleduck/primitives/alert-dialog` |
| API docs | [`duck-primitives/api/alert-dialog.mdx`](../../../../apps/duck/content/docs/duck-primitives/api/alert-dialog.mdx) |
| Styled component | [`registry-ui/src/alert-dialog`](../../../registry-ui/src/alert-dialog) |
| Styled docs | [`duck-ui/components/alert-dialog.mdx`](../../../../apps/duck/content/docs/duck-ui/components/alert-dialog.mdx) |

Built on [Dialog](../dialog), whose README covers what the two share.

## Benchmarks

<!-- benchmarks -->
Smaller than Base UI, React Aria, Ark UI and Headless UI; larger than Radix. Faster in all 25 timed comparisons.

| Measure | gentleduck | Radix | Base UI | React Aria | Ark UI | Headless UI |
|---|--:|--:|--:|--:|--:|--:|
| Size, gzipped bytes | 14,488 | **14,089 (1.03x)** | 25,060 (0.58x) | 28,852 (0.50x) | 21,680 (0.67x) | 16,899 (0.86x) |
| Mount x100, ms | 2.38 | 2.51 (0.95x) | 6.25 (0.38x) | 5.52 (0.43x) | 5.56 (0.43x) | 3.46 (0.69x) |
| Unmount x100, ms | 0.406 | 0.475 (0.85x) | 0.936 (0.43x) | 0.863 (0.47x) | 0.837 (0.49x) | 0.420 (0.97x) |
| Unmount open x100, ms | 3.22 | 5.53 (0.58x) | 3.58 (0.90x) | 4.05 (0.79x) | 1142 (0.00x) | 17.8 (0.18x) |
| Open, ms | 1.68 | 1.83 (0.92x) | 2.41 (0.70x) | 2.28 (0.74x) | 2.26 (0.74x) | 1.99 (0.84x) |
| Close, ms | 1.19 | 1.23 (0.97x) | 2.12 (0.56x) | 1.35 (0.88x) | 1.76 (0.68x) | 1.25 (0.96x) |

Where gentleduck is behind:

- Size against Radix: 1.03x, 399 bytes more.

Each cell after gentleduck's is that library's figure, with gentleduck's as a multiple of it in brackets: under 1x is smaller or faster, and bold marks where gentleduck is behind. x100 is a hundred copies at once. A time is the median of the main thread's work in production React on headless Chromium, until the frame that shows the result has painted, including what a library leaves to an effect, a later task or the next frame. The hundred copies mount and unmount closed, Unmount open tears them down once every one shows, and Open and Close time a single copy. Versions: Radix 1.1.23, Base UI 1.0.0-rc.0, React Aria 1.22.1, Ark UI 5.40.0 and Headless UI 2.2.10.

React Aria, Ark UI and Headless UI have no alert dialog of their own; each is its dialog with `role="alertdialog"`.
<!-- /benchmarks -->

## Tests

The stories, styled as duck-ui's alert dialog, cover a dialog confirming a delete, with a button outside it to press;
one open as the page loads; `initialFocus` on the action and `finalFocus` on an Undo button; an action that prevents
its own close while its work runs, then closes; the open state held in state with no trigger; Escape refused; a long
agreement scrolling inside the card; one opened from inside a dialog; kept mounted while closed; portalled into a
container; every event logged; MotionAlertDialog's spring; `asChild` parts; and right to left under a provider. The end-to-end suite runs the
delete, `initialFocus`, async and right-to-left stories in Chromium, Firefox and WebKit.

Each test written for this module was proven by changing the code and watching a test fail. The suites taken from
Base UI run that library's own cases against this code. Each file's header names its source and every case left
out, and not every case in them was proven that way.

<!-- tests -->
| Suite | Tests | Files |
|---|--:|---|
| Unit | 54 | `alert-dialog.base-ui.test.tsx` 3, `alert-dialog.radix.test.tsx` 18, `alert-dialog.test.tsx` 33 |
| End to end | 6 | `alert-dialog.e2e.ts` 6 |
| registry-ui | 10 | `alert-dialog.test.tsx` 6, `motion-alert-dialog.test.tsx` 4 |
<!-- /tests -->

<!-- behaviour -->
<details>
<summary>60 behaviours, one per test</summary>

**Unit, `alert-dialog.base-ui.test.tsx`**

- Base UI alert dialog
  - is an alert dialog named by its title and described by its description
  - stays open on a press of its overlay
  - hides the rest of the page from assistive technology while open

**Unit, `alert-dialog.radix.test.tsx`**

- given a default AlertDialog
  - should have no accessibility violations in default state
- given a default AlertDialog &gt; after clicking the trigger
  - should open the content
  - should have no accessibility violations when open
  - should focus the cancel button
- AlertDialog.Trigger
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set
- AlertDialog.Overlay
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set
- AlertDialog.Content
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set
- AlertDialog.Title
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set
- AlertDialog.Description
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set
- AlertDialog.Action
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set
- AlertDialog.Cancel
  - spreads props it does not consume onto the element it renders
  - forwards props to the child element when `asChild` is set

**Unit, `alert-dialog.test.tsx`**

- AlertDialog
  - renders trigger with data-slot="dialog-trigger"
  - trigger has aria-haspopup="dialog"
  - trigger starts with data-state="closed"
  - opens on trigger click
  - renders content with role="alertdialog" when open
  - content has aria-labelledby pointing to title
  - content has aria-describedby pointing to description
  - renders action and cancel buttons
  - calls onOpenChange when trigger clicked
  - forwards ref to trigger
  - trigger has type="button"
  - tells assistive technology it is modal, even when told it is not
  - stays modal when told otherwise, hiding the page behind it
  - takes a role passed to its content over alertdialog
  - hands its parts the scope it is given
  - names each part in React DevTools
  - content has data-state="open" when open
  - title renders as h2
  - action buttons have type="button"
  - portaled content inherits dir from DirectionProvider
- AlertDialog warnings in development
  - warns when the content has no description, naming the part to render
  - errors when the content has no title, naming the alert dialog parts
  - stays quiet when the content has one
- AlertDialog outside
  - stays open when the pointer is pressed outside it
- AlertDialog focus targets
  - runs an onOpenAutoFocus of its own before focusing the cancel button
  - focuses the cancel button on open
  - focuses the element initialFocus names on open rather than the cancel button
  - focuses the cancel button when the element initialFocus names is gone
  - leaves focus on the trigger when initialFocus is false
  - focuses the element finalFocus names on close rather than the trigger
  - returns focus to the trigger when the element finalFocus names is gone
  - focuses the first tabbable element on open when there is no cancel button
  - focuses the content on open when nothing in it takes focus

**End to end, `alert-dialog.e2e.ts`**

- AlertDialog
  - focuses Cancel on open, keeps Tab inside, and hands focus back to the trigger on Escape
  - stays open on a click outside, and runs the action once it is chosen
  - closes on Cancel without running the action
  - focuses the part initialFocus names in place of Cancel
  - stays open while an action that prevented its close works, then closes
  - writes the direction a provider gives on the content

</details>
<!-- /behaviour -->

## Beyond Radix

- `AlertDialog.Content` takes `initialFocus` and `finalFocus`, as Base UI's alert dialog does and as
  React Aria's `autoFocusButton` picks the button to focus: the element to focus on open in place of
  `AlertDialog.Cancel`, and on close in place of the trigger, or `false` to leave focus where it is.
- Nested in a dialog's content, it is a nested dialog like any other, with `data-nested` and the stacking
  variable.
- Its content carries `aria-modal="true"` while open, so axe knows it is modal when its overlay covers only a
  container rather than the page.

## Fixed

- Passes every Radix alert-dialog test.
- With no `AlertDialog.Cancel`, focus starts on the first element in the content that takes it, or on the
  content itself. It went nowhere, as it still does in Radix, so focus stayed on the trigger behind the
  overlay until the first Tab.
- An `initialFocus` naming an element that is not rendered falls back to `AlertDialog.Cancel`, where it went
  nowhere.
- It logs one description warning, Dialog's, where it logged a second of its own.

## Smaller and faster

- The content drops its own composed ref, `Slottable` and description warning, and reuses Dialog's.
- Its six pass-through parts, from `Trigger` to `Action`, come from the factory the menus use, where each was
  written out.
- It shares one `focusOn` with Dialog and Popover for its focus targets.
- Its layer has its `pointer-events` written from one shared stack and adds no listeners of its own, so
  unmounting 100 open alert dialogs takes 0.60 of Radix's time.
- Each part's ref is typed as its DOM element.
- The content refuses a close on a press outside once, in `onInteractOutside`, which every press and focus
  outside reaches. It refused it in `onPointerDownOutside` too.

## Breaking changes

- The parts carry no `dir` attribute, as in Dialog, and the content and the overlay carry none at all without a
  `dir` on the root or a `DirectionProvider`.

## registry-ui

- `AlertDialogFooter`, `DialogFooter` and `SheetFooter` space their buttons when they stack on small
  screens, where the buttons touched.
- `AlertDialogContent` takes `initialFocus` and `finalFocus`. A new example asks for a project's name
  before deleting it and focuses that field on open.
- The docs drop the claim that `AlertDialogTrigger` has no `asChild`, which every example uses.
- `AlertDialogContent` with `forceMount` stays in the page while closed. It drew its portal without the prop, so
  the portal unmounted it and the documented `forceMount` did nothing. Its overlay, kept with it, holds the end
  of its fade and lets presses through, so it never covers the page once closed.
- `AlertDialogContent` and `MotionAlertDialogContent` take `container`, handed to its portal, so the question
  renders into an element of your own, such as one carrying another theme. It always portalled to `document.body`,
  so the `container` documented on `AlertDialogPortal` could not reach it. Their props are
  `IAlertDialogContentProps`.
- Two examples: a question portalled into a dark panel, and one asked as it mounts through `defaultOpen`, once
  the user tries to leave.

## Later

- Removing the `__scopeAlertDialog` scope props is breaking, and waits with the other scope removals.
