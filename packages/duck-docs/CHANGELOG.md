# @gentleduck/docs

## 4.0.0

### Major Changes

- bc40575: `ComponentPreview` renders its example once the preview nears the screen, read by `@gentleduck/lazy`. The examples further down wait for the page's load, then render one at a time while the browser is idle, each once the one before it has drawn. The examples in view draw first, and a page with many examples no longer mounts them all in one long task.

  **Breaking**

  - `@gentleduck/lazy` is a new peer dependency.

- a37c2b4: Code no longer reads `--duck-font-style`, and an example's preview no longer sets `not-italic`. Both served the docs site's italic mode, which is gone.

  **Breaking**

  - A page that set `--duck-font-style` to italicise its code sets `font-style` on the code itself.

- e815b65: The docs components no longer need Next.js, so any React app can use them.

  **Breaking**

  - `next` is no longer a peer dependency. `DocsProvider` takes `linkComponent`, the app's own link, and `pathname`, the current path from its router. Without them, links are plain anchors and the sidebar shows no current page.
  - `Mdx` renders a page's compiled module: `<Mdx content={page.default} />`, with optional extra `components`. `compileMdxBody`, `trustCompiledMdxBody` and the `CompiledMdxBody` type are removed, since nothing evaluates a body string with `new Function` any more.
  - `ComponentPreview` renders its example in the browser only, inside `Suspense`, so an example may be a `React.lazy` component.
  - It no longer depends on `@gentleduck/md` or `zod`, and `@gentleduck/vim` is no longer a peer dependency. `trackEvent` takes the same `Event` but no longer validates it, since it sends nothing.

  **Added**

  - `RegistryIndexProvider` gives one page its own previews ahead of the provider's index, so a page loads only the examples it shows.
  - `useDocsLink` and `useDocsPathname` read the link and path `DocsProvider` was given.
  - `MermaidBlock` takes `lightSrc` and `darkSrc`, URLs of the rendered SVGs, and fetches the one the theme needs.
  - `DocsCopyPage` takes a loader for `page` as well as a string, and calls it when the pointer or focus reaches the button.
  - `mdxComponents` is exported, the set `Mdx` renders with.
  - `CopyButton` is exported from `@gentleduck/docs/client`, and `trackEvent` with its `Event` type from `@gentleduck/docs`.
  - With `registryItemUrls` in the site config, `ComponentPreview` opens its example on a page of its own, or in v0, ChatGPT, Claude or Scira with the example's page and source handed over.
  - Everything that loads, a preview, its code, a diagram, shows `LoadingSkeleton`, a soft pulse filling the box, rather than an empty box or a spinner. It is exported for an app's own loading states.

  **Fixed**

  - The copy-page menu's provider links take the menu item's props, so arrow keys and focus reach them.
  - The copy-page actions and the top pager are button groups, and the menu opens with its animation, as the same menu on every screen size.
  - `DocsPathBreadcrumb` shows the whole path, folding the middle into a menu only when it does not fit, and no longer cuts the page name at a fixed width.

### Patch Changes

- e815b65: The docs components' focus styles match the library's: `outline-hidden` instead of `outline-none`, so Windows High Contrast still draws an outline, and the table-of-contents marker and the preview's resize handle name the properties they animate instead of `transition-all`. A link inside an example's preview no longer navigates the page, so a demo's placeholder link neither scrolls the docs to the top nor leaves them. The docs app marks its page wrapper `data-drawer-wrapper`, the drawer's own attribute.
- e815b65: A table or code block that scrolls takes focus and a name from the heading above it, so the arrow keys scroll it. The empty section links beside each heading leave the Tab order. Inline code is never under 14px and wraps when it is too long for its line. The sidebar matches the table of contents: 14px titles at medium weight, 14px links in the muted colour that brighten on hover, and the current page in the text colour. The breadcrumb's links stand 24px tall, and it names each page by its title in the nav, with a folder with no page in capitals where its name is an acronym, so `duck-ui` reads Duck UI rather than Duck Ui. The preview's copy button copies the example's code, which it had read from the wrong child of the code block, and copies over plain http too, where the browser has no Clipboard API; it shows the check only once the copy has happened.
- e815b65: Code, `kbd`, `samp` and `pre` in MDX pages are set at weight 400 instead of 700, so code blocks no longer read as bold. Inline code inside `strong` follows the `strong` weight, 600.

  Page titles are semibold with tight tracking, like the other headings, and table headers and tab triggers are medium. Headings no longer carry the `font-heading` class, which no theme defined.

- e815b65: An example's root never outgrows its preview, so an example given a fixed width shrinks on a phone. `revealFocused` is exported: as a focus handler it scrolls a control that is half in view fully into every scrolling box around it. The sidebar brings the page's own link into view, at once when the page loads and smoothly on a move between pages; it used to scroll a box that does not scroll, so a page low in the list opened with its link out of sight.

  A preview pads its example 16px at the sides below `sm`, and 40px from there up as before, so an example as wide as a phone allows is not squeezed.

- e815b65: Focus rings are drawn whole wherever a box around them clips. An accordion item no longer clips its own trigger's ring, since its content already clips itself for the animation. Sidebar menu rows draw their ring inside the row, so a scrolling sidebar or a collapsing group cannot cut it. A motion tab panel sits 4px in from the box that clips its slide, with that box pulled 4px out, so its ring shows and its content stays where it was. A resize handle shows focus as a ring-coloured bar over its hit area, since a ring around a line that spans its group is cut at both ends. The json editor shows focus as its border alone, which is all the clipped ring ever showed. A scroll area leaves 4px at its edge when Tab scrolls a control into view.

  In the docs, sidebar and "On this page" links draw their ring inside the link, tab bar tabs draw it over their underline so it frames the whole tab, the breadcrumb no longer clips its first link, and an example wider than its preview starts at the left edge instead of spilling past it where no scroll reaches.

  A resizable panel draws a ring inside itself when Chrome makes it a Tab stop, which it does once the panel's content overflows. A chart shows a ring when Tab reaches it, where its outline was hidden. A `typeset-scroll` wrapper shows a ring when it takes focus.

  In the docs, a Callout with an icon lets its text column shrink, so long code in it wraps instead of widening the page on a phone, and a control that takes focus inside an example wider than its preview is scrolled fully into view.

- e815b65: `@gentleduck/docs` takes any `lucide-react` from 1.6.0 up as its peer, where it asked for exactly 1.6.0. An app on a newer `lucide-react` got a second copy for the docs components, which names an icon without the alias classes the newer copy adds, so the icons it drew failed hydration against the server's. `@gentleduck/registry-ui` depends on `lucide-react` 1.47.0.

## 3.0.4

### Patch Changes

- 22e853d: Centered component previews fall back to the top when an example is taller than the preview, instead of overflowing above the scroll area.
- 27ffc5e: Component and code previews keep the preview tab mounted when you switch to the code tab, so an example keeps its state when you come back.

## 3.0.3

### Patch Changes

- 1d53c95: Depend on `@gentleduck/md` `^0.6.4`, which warns, PW002, when a page's frontmatter YAML does not parse, instead of compiling the page as if it had no frontmatter.

## 3.0.2

### Patch Changes

- 396cdfa: Depend on `@gentleduck/md` `^0.6.3`, which draws every mermaid diagram in one long-lived browser instead of launching node and headless Chrome for each diagram and theme.

## 3.0.1

### Patch Changes

- bfa58d9: Stop the on-page table of contents from splitting words mid-character. Long entries such as `throwError(code, meta?)` broke as `throwError(code, m` / `eta?)`; they now wrap between words, and split inside a word only when a single run cannot fit.

## 3.0.0

### Major Changes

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
  - @gentleduck/hooks@1.0.0
  - @gentleduck/vim@0.3.0

## 2.0.1

### Patch Changes

- 95dbbce: Standardize README headers across all packages: centered logo, h1, tagline, nav links, and npm badges (matching the @duck-md template). Replace per-repo `*.gentleduck.org` subdomain refs with path-based `gentleduck.org/duck-<name>` URLs. No runtime code changes.
- Updated dependencies [95dbbce]
  - @gentleduck/hooks@0.2.2
  - @gentleduck/libs@0.2.2
  - @gentleduck/vim@0.2.2

## 2.0.0

### Major Changes

- 86d2d3a: **Breaking:** drop `buildSidebar`, `SidebarDoc`, and `BuildSidebarOptions` exports.

  The auto-generated sidebar utility is removed. Consumers should declare per-package sidebars statically via typed config files instead — see the `apps/duck/config/sidebars/<pkg>.ts` pattern in the repo.

  Migration:

  ```diff
  - import { buildSidebar } from '@gentleduck/docs'
  - const sidebar = buildSidebar(docs, { pkg: 'duck-cli' })
  + // apps/your-app/config/sidebars/duck-cli.ts
  + import type { IDocsConfig, ISidebarNavItem } from '@gentleduck/docs'
  + export const duckCliSidebar: IDocsConfig = {
  +   mainNav: [], chartsNav: [],
  +   sidebarNav: [
  +     { title: '', href: '/duck-cli/introduction', items: [
  +       { title: 'Introduction', href: '/duck-cli/introduction', items: [] },
  +     ]},
  +   ],
  + }
  ```

  `DocsPagerTop`, `DocsPagerBottom`, and `DocsSidebarNav` still accept a `config` prop so per-package sidebars wire in cleanly.

  `IDocsConfig`, `ISidebarNavItem`, `INavItem`, and the rest of the type exports are unchanged.

## 1.0.3

### Patch Changes

- 918b34c: Strip `workspace:*` and `catalog:` protocol tokens from `devDependencies`/`dependencies`/`peerDependencies` of every public package before `changeset publish`. Previously published artifacts leaked these tokens into npm metadata, which broke strict resolvers (bun, deno) for downstream consumers. Adds `scripts/clean-publish.ts` and wires it into the root `release` script with a `git checkout` restore step so source remains workspace-friendly.
- Updated dependencies [918b34c]
  - @gentleduck/hooks@0.2.1
  - @gentleduck/libs@0.2.1
  - @gentleduck/vim@0.2.1

## 1.0.2

### Patch Changes

- cc02228: fix(docs-sidebar): add aria-label fallback so the depth-0 group header link in `DocsSidebarNav` always exposes an accessible name even when the section title is empty (the introduction section).

  fix(velite): switch the rehype-pretty-code light theme from `github-light` to `github-light`. The github-light keyword red `#D73A49` failed 4.5:1 contrast against the docs surface in light mode; github-light uses darker tokens that pass WCAG AA.

## 1.0.1

### Patch Changes

- b4706d3: Replace `workspace:*` deps in published `dependencies` and `peerDependencies` with explicit semver. Previous publishes leaked `workspace:*` to the npm tarball, breaking `bun install` for downstream consumers (`error: Workspace dependency "@gentleduck/calendar" not found`).

## 1.0.0

### Minor Changes

- 7d6fb7b: Update internal dependencies: hooks, libs, vim, registry-ui bumped to new minor versions.

### Patch Changes

- Updated dependencies [7d6fb7b]
  - @gentleduck/hooks@0.2.0
  - @gentleduck/libs@0.2.0
  - @gentleduck/vim@0.2.0

## 0.3.3

### Patch Changes

- 3971d93: Make all text and heading sizes responsive across docs

## 0.3.2

### Patch Changes

- bff0977: fix: responsive breadcrumb with ellipsis on mobile, pager now includes index pages with children
- 32d0136: fix: replace removed lucide-react brand icons (Github, Twitter) with inline SVGs, fix import ordering
- Updated dependencies [32d0136]
  - @gentleduck/vim@0.1.18

## 0.3.1

### Patch Changes

- 76e824b: fix: presence animation interrupt, breadcrumb keys, theme hydration, nested buttons

  - Presence: cancel in-flight exit animation on re-mount to prevent stale animationend from unmounting re-opened content
  - Breadcrumb: move key from BreadcrumbItem to Fragment (React key warning)
  - ModeSwitcher: use stable aria-label until mounted to prevent hydration mismatch
  - PopoverTrigger: add asChild to calendar-7 and combobox-7 to prevent nested buttons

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

## 0.2.13

### Patch Changes

- 24b824b: Fix header shifting right when scroll is disabled by dialogs or sheets. Compensates for the removed scrollbar width using the CSS variable set by react-remove-scroll.

## 0.2.12

### Patch Changes

- 0fd319f: Update carousel, pagination, and sidebar components with tests and fixes.

## 0.2.11

### Patch Changes

- f593df5: Bump version to sync downstream consumers.

## 0.2.10

### Patch Changes

- 80f8c4c: Fix declaration output for shared docs and registry UI components so consumer apps keep valid props during production typechecking.

## 0.2.9

### Patch Changes

- 652edb5: Replace translucent backdrop-blur header with solid `bg-background` in site header.

## 0.2.8

### Patch Changes

- 6f0e067: Standardize package exports to use explicit named exports, add `sideEffects` field and `types` export entries to package.json, and annotate internal APIs with `@internal` JSDoc tags.
- Updated dependencies [6f0e067]
  - @gentleduck/hooks@0.1.13
  - @gentleduck/libs@0.1.16
  - @gentleduck/vim@0.1.17

## 0.2.7

### Patch Changes

- 5e8d19f: fix header backdrop

## 0.2.6

### Patch Changes

- 43817f1: Move DocsPathBreadcrumb component from duck-ui-docs app to @gentleduck/docs package

## 0.2.5

### Patch Changes

- 9afd136: Fix copy button icon sizing in DocsCopyPage - add explicit size-3.5 to Copy, Check, and ChevronDown icons.

## 0.2.4

### Patch Changes

- 2b6e8d0: Resolve all biome lint warnings, improve type safety, and add test coverage across the monorepo.
- Updated dependencies [2b6e8d0]
  - @gentleduck/hooks@0.1.12
  - @gentleduck/libs@0.1.15
  - @gentleduck/vim@0.1.16

## 0.2.3

### Patch Changes

- 5ccba20: fixed the copy-button z-index

## 0.2.2

### Patch Changes

- fix(search): disable primitive's built-in filter when using custom lunr search

  The command menu had two competing filtering systems: lunr-based search and the primitive's
  substring filter. The primitive's filter was hiding items via `el.hidden = true` even when
  lunr correctly found them, causing search results to not appear. Added `shouldFilter` prop
  to the Command primitive to allow disabling the built-in filter.

## 0.2.1

### Patch Changes

- 2dddadb: fixing some issues

## 0.2.0

### Minor Changes

- 9f5eb58: Introduce local font preset support across docs UI, switch docs app fonts from Geist to bundled local assets (JetBrains Mono Nerd, Inter, Inria Serif), update MDX/code typography behavior, and migrate syntax highlighting compatibility for the docs pipeline.

## 0.1.1

### Patch Changes

- abe4c0a: update the header

## 0.1.0

### Minor Changes

- c1c256f: feat: migrate from @shikijs/compat to shiki v2 and resolve mermaid locally

  Replaced @shikijs/compat with native shiki v2 createHighlighter. Improved
  rehype-mermaid to resolve mermaid from node_modules instead of CDN, and
  added --allow-file-access-from-files for local rendering.

### Patch Changes

- 995316e: feat: increase header transparency and add gradient blob styling

  Updated site-header to use more transparent background with stronger
  backdrop blur. Added gradient blob decorations to hero sections,
  feature sections, and sponsor sections across all docs apps.

## 0.0.16

### Patch Changes

- 7c2aa88: Update dependencies and publish unpublished packages
- Updated dependencies [7c2aa88]
  - @gentleduck/hooks@0.1.11
  - @gentleduck/libs@0.1.14
  - @gentleduck/vim@0.1.15

## 0.0.15

### Patch Changes

- c9bbef8: Documentation and style updates.
- Updated dependencies [c9bbef8]
  - @gentleduck/hooks@0.1.10
  - @gentleduck/libs@0.1.13
  - @gentleduck/vim@0.1.14

## 0.0.14

### Patch Changes

- ad86755: Overhaul MDX rendering pipeline, improve docs layout, and add accessibility support.

  **MDX Rendering:**

  - Refactor MDX rendering pipeline for better performance and maintainability
  - Split MDX styles into layered CSS files for modular theming
  - Decompose MDX runtime and type plugin metadata into separate modules
  - Improve mermaid block rendering and callout icon support

  **Docs Layout:**

  - Add SVG path indicator with mask-image highlight to table of contents
  - Enhance TOC sidebar with edit links, scroll navigation, and formatting
  - Add skeleton fallback to TOC tree to prevent layout shift on mount
  - Fix toolbar height and empty TOC handling
  - Show prev/next pager buttons on all doc pages, not just components
  - Add loading and error states for ComponentPreview and ComponentSource

  **Search and Performance:**

  - Replace command menu substring search with lunr.js full-text search
  - Lazy-load CommandMenu, MobileNav, and CardsDemo components
  - Refactor command navigation model and virtualize command menu

  **Accessibility:**

  - Comprehensive accessibility audit across examples, blocks, and docs
  - Add aria-hidden to decorative icons in sidebar, preview-panel, and upload
  - Increase touch target size in docs sidebar to meet WCAG guidelines
  - Add prefers-reduced-motion support across animation components

  **Testing:**

  - Add bun-based MDX regression tests and docs architecture tests

- Updated dependencies [ad86755]
  - @gentleduck/hooks@0.1.9
  - @gentleduck/libs@0.1.12
  - @gentleduck/vim@0.1.13

## 0.0.13

### Patch Changes

- 919f689: Improve mermaid diagram block rendering with better sizing and dark mode support. Fix ordered-list indentation for nested items.

## 0.0.12

### Patch Changes

- d46534e: Update default sans font fallback from Geist to Montserrat for improved cross-platform typography consistency.

## 0.0.11

### Patch Changes

- fe4335d: Fix missing peer dependency causing build failures in downstream consumers.

## 0.0.1

### Patch Changes

- 3e65b9f: Initial public release of the @gentleduck/docs MDX rendering framework.
