<p align="center">
  <img src="../../public/logo-dark.svg" alt="@gentleduck/docs" width="120"/>
</p>

<h1 align="center">@gentleduck/docs</h1>

<p align="center">
  Shared docs app kit used by the gentleduck/ui docs apps.
</p>

<p align="center">
  <a href="../../LICENSE">MIT</a> -
  <a href="../../CHANGELOG.md">Changelog</a> -
  <a href="../../CONTRIBUTING.md">Contributing</a> -
  <a href="https://gentleduck.org/duck-ui">Docs</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@gentleduck/docs"><img src="https://img.shields.io/npm/v/@gentleduck/docs.svg" alt="npm"/></a>
  <a href="https://www.npmjs.com/package/@gentleduck/docs"><img src="https://img.shields.io/npm/dm/@gentleduck/docs.svg" alt="downloads"/></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/npm/l/@gentleduck/docs.svg" alt="MIT"/></a>
</p>

---

Shared docs app kit for building documentation sites.

Provides MDX rendering, page layouts, navigation, search, AI chat and theming for a gentleduck docs app. It is not tied to a framework: `DocsProvider` takes the router's link component and the current path.

## Quick Start

```bash
bun add @gentleduck/docs
```

```tsx
import { DocsProvider, Mdx } from '@gentleduck/docs/client'
import Page from './content/introduction.mdx'

<DocsProvider docsConfig={docsConfig} linkComponent={Link} pathname={pathname} siteConfig={siteConfig}>
  <Mdx content={Page} />
</DocsProvider>
```

`Link` is any component taking `href`; an `<a>` is the default. `Mdx` renders a compiled MDX module, such as one `@gentleduck/md` produces.

## What it includes

- **MDX components** -- code blocks, callouts, tabs, component previews, mermaid diagrams, linked cards
- **Page layouts** -- site header/footer, sidebar navigation, table of contents, breadcrumbs, pager, copy-page menu
- **AI chat** -- built-in chat panel
- **Theming** -- theme provider, mode toggle, color system, CSS variables
- **Utilities** -- event tracking, chart color helpers, date formatting

## Entry points

| Entry point | Description |
| --- | --- |
| `@gentleduck/docs` | Types, config helpers, lib utilities (server-safe) |
| `@gentleduck/docs/client` | React components, hooks, providers (`'use client'`) |
| `@gentleduck/docs/context` | `DocsProvider`, `RegistryIndexProvider` and their hooks |
| `@gentleduck/docs/types` | Shared types |
| `@gentleduck/docs/styles/mdx.css` | MDX content styles |

## License

MIT
