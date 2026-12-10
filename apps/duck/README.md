<p align="center">
  <img src="./public/og/root.png" alt="gentleduck/ui" width="800"/>
</p>

# @gentleduck/ui-docs

The gentleduck documentation site, on TanStack Start. Every docs page is prerendered at build, and only the share images, MCP and chat answer on a server.

## Commands

```bash
bun run dev          # generate, then the dev server on :3008
bun run build        # generate, then the client, server and every prerendered page
bun run check-types  # generate, then tsc
bun run test         # the plugins, sidebars and server routes
```

`generate` writes what the build reads and git ignores: the registry (`public/r`) and its component index (`__ui_registry__`) from `registry-build`, the block data in `generated/` from `scripts/build-registry-data.ts`, and the package changelog pages.

## How a page is built

- `content/docs/<package>/**/*.mdx` is the content. A page's URL is its path under `content/docs`, and its frontmatter names its title, description, sidebar section and order.
- `plugins/duck-md` compiles each page with `@gentleduck/md` into its own module, which its route loads. The dev server compiles every page as it starts and recompiles a page when it is saved, keeping each one in `node_modules/.cache/duck-md/pages` under a hash of its text, the config and the registry index, so a restart compiles only what changed. It also serves the page list as `virtual:duck-md/*` modules and writes each page's markdown to `/<page>.md`.
- `plugins/registry-previews.ts` fills each `<ComponentPreview>` and `<ComponentSource>` with its source before the compile, and gives a page a `previews` export naming only the examples it shows.
- `routes/_app/$package/$.tsx` is every docs page, and `routes/_app/$package/index.tsx` every package's landing, from `config/landings/<package>.tsx`.
- `config/sidebars/<package>.ts` is each package's sidebar. A test fails when a page is missing from its sidebar or a sidebar links to no page.

## Diagrams

Mermaid diagrams render at build with `mmdc`, and `diagrams/` keeps every rendered SVG, named by a hash of its theme and source. The build reads a diagram from there before it would render one, but only once `mmdc --version` succeeds. A machine without `mmdc`, such as the deploy's, finds the stub in `scripts/mmdc-stub` last on its PATH, so it still builds every diagram already in the folder. After adding or changing a diagram, build once locally with `mmdc` installed and commit the new file in `diagrams/`.

## Deploy

Vercel runs `turbo run build --filter @gentleduck/ui-docs`, through Nitro's Vercel preset. Its Hobby plan cannot connect a repository an organization owns, so `.github/workflows/deploy-docs.yml` deploys production from `master` with the Vercel CLI and the `VERCEL_TOKEN` secret. The old addresses' redirects live in `config/redirects.ts`, and the build copies the MDX the MCP and chat routes read into the server function.

## Environment

`.env` is optional; `.env.example` lists the variables. `VITE_*` values reach the browser. The chat route needs `OPENROUTER_API_KEY` or `GOOGLE_GENERATIVE_AI_API_KEY`.
