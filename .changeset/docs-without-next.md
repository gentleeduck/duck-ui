---
'@gentleduck/docs': major
---

The docs components no longer need Next.js, so any React app can use them.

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
