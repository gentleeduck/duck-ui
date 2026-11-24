# Drawer

A dialog that slides from an edge and follows a drag: snap points, nested drawers, a scaled page and the on-screen
keyboard. Ported from [vaul](https://github.com/emilkowalski/vaul) by Emil Kowalski (MIT, see [LICENSE](./LICENSE)),
which is no longer maintained, onto this library's [Dialog](../dialog).

| Part | Where |
|---|---|
| Primitive | `@gentleduck/primitives/drawer` |
| API docs | [`duck-primitives/api/drawer.mdx`](../../../../apps/duck/content/docs/duck-primitives/api/drawer.mdx) |
| Styled component | [`registry-ui/src/drawer`](../../../registry-ui/src/drawer) |
| Styled docs | [`duck-ui/components/drawer.mdx`](../../../../apps/duck/content/docs/duck-ui/components/drawer.mdx) |

## Benchmarks

<!-- benchmarks -->
Smaller than React Aria and Ark UI; larger than vaul.

| Measure | gentleduck | React Aria | Ark UI | vaul |
|---|--:|--:|--:|--:|
| Size, gzipped bytes | 20,509 | 32,732 (0.63x) | 32,018 (0.64x) | **19,993 (1.03x)** |

Where gentleduck is behind:

- Size against vaul: 1.03x, 516 bytes more.

Each cell after gentleduck's is that library's figure, with gentleduck's as a multiple of it in brackets: under 1x is smaller or faster, and bold marks where gentleduck is behind. x100 is a hundred copies at once. A time is the median of the main thread's work in production React on headless Chromium, until the frame that shows the result has painted, including what a library leaves to an effect, a later task or the next frame. Versions: React Aria 1.22.1, Ark UI 5.40.0 and vaul 1.1.2.

gentleduck's drawer is vaul ported onto its own dialog, so here it meets vaul itself, React Aria's Sheet and Ark UI's Drawer, each of which also tracks a swipe.
<!-- /benchmarks -->

## Files

| File | Holds |
|---|---|
| `drawer.tsx` | The Root: open state, the hooks below, and the Dialog it renders |
| `content.tsx`, `overlay.tsx`, `handle.tsx`, `portal.tsx`, `nested-root.tsx` | The parts |
| `drawer.libs.ts` | The physics as pure functions: release, snap points, fades, the scaled page |
| `use-drag.ts` | The pointer engine |
| `use-snap-points.ts` | The active snap point and placing the drawer at it |
| `use-scale-background.ts`, `use-keyboard-reposition.ts`, `use-nested-drawers.ts` | The page, the keyboard, a drawer behind another |

## What changed from vaul

Built on this library's Dialog, so the Dialog's focus, scroll lock, layers and modality hold, and these vaul issues do
not arise: #497, #509, #496, #534, #577, #582 (a drawer that is not modal trapping focus, hiding the page or blocking
it) and #517 (`aria-hidden` while focus is outside). No stylesheet is injected (#465), and the body is never moved,
so vaul's `usePositionFixed` and its `usePreventScroll` copy are gone.

Fixed in the port, each with a test named after it:

| vaul | Fix |
|---|---|
| #492, #520, #558 | A controlled drawer reports every change, and `onAnimationEnd` fires for prop-driven opens and closes |
| #540 | A nested drawer opened through `open` stacks |
| #482 | A drag from a portalled child does not move the drawer |
| #391, #293 | A press on a field, a slider or a marked element never starts a drag |
| #628 | A drawer that cannot be dismissed stops at its first snap point instead of sticking |
| #654 | A page scrolled behind a drawer that is not fixed does not hold the drag |
| #629 | `onDrag` hears every move |
| #633, #636, #539 | The keyboard: only a field inside this drawer counts, transient iOS heights are ignored, Android keeps its height |
| #537, #557, #552 | The scaled page measures its own size, counts the safe-area inset, and takes a background colour |
| #638 | iPadOS is found by its touch points |

Also fixed: a fast release from the first snap point closed the drawer and then snapped it to a point that does not
exist; a drawer behind a nested one went back to 0 rather than to its snap point; and a handle on the last snap point of a
drawer that cannot be dismissed set the snap point to `undefined`. A drag that would close a drawer its owner keeps open, such as one given
`open` and no `onOpenChange`, left it where the pointer let go; it springs back to where it rests.

## Tests

| File | Covers |
|---|---|
| `drawer.libs.test.ts` | The physics, as tables |
| `drawer.test.tsx`, `drawer.drag.test.tsx`, `drawer.snap.test.tsx`, `drawer.environment.test.tsx` | The parts in jsdom, with laid-out boxes stubbed |
| `drawer.vaul.test.tsx` | vaul's Playwright cases, in jsdom |
| `drawer.e2e.ts`, `drawer.vaul.e2e.ts` | The same in Chromium, Firefox and WebKit, over the stories |

The iOS keyboard, an installed PWA and the address bar need a real phone; the tests stub `visualViewport`.
