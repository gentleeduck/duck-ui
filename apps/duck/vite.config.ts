import { readFileSync } from 'node:fs'
import { cp } from 'node:fs/promises'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'
import { BLOCK_CATEGORIES } from './config/blocks.ts'
import { INSTALL_CODE } from './config/landing-install.ts'
import { redirects } from './config/redirects.ts'
import { readDocs } from './plugins/duck-md/content.ts'
import { duckMd } from './plugins/duck-md/index.ts'
import { landingInstall } from './plugins/landing-install.ts'
import { createMarkdown } from './plugins/markdown.ts'
import { registryPreviews } from './plugins/registry-previews.ts'
import { siteFiles } from './plugins/site-files.ts'

const appDir = import.meta.dirname
const repoDir = path.resolve(appDir, '../..')

// duck-md reads the SVGs in `diagrams/` only once `mmdc --version` succeeds. Without mmdc, as on a build machine, it
// skips every diagram and the page shows the chart's source. Last on the PATH, so an installed mmdc still draws.
process.env.PATH = [process.env.PATH, path.join(appDir, 'scripts/mmdc-stub')].join(path.delimiter)
const previews = registryPreviews({ appDir, repoDir })
const toMarkdown = createMarkdown({ appDir, repoDir })

const registryIndex: { name: string }[] = JSON.parse(
  readFileSync(path.join(appDir, 'generated/registry-index.json'), 'utf8'),
)
const pages = [
  ...readDocs(path.join(appDir, 'content')).map((doc) => `/${doc.permalink}`),
  ...registryIndex.map((entry) => `/view/${entry.name}`),
  ...BLOCK_CATEGORIES.map((category) => `/blocks/${category}`),
]

export default defineConfig({
  plugins: [
    duckMd({
      appDir,
      compile: {
        mermaid: {
          fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          theme: { dark: 'dark', light: 'default' },
          themeVariables: {
            fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '14px',
          },
        },
        // Bundled syntect themes only: one that is not bundled leaves `--dmc-light` unset.
        prettyCode: {
          defaultMode: 'dark',
          includePreBackground: false,
          multiThemeStrategy: 'css-vars',
          theme: { dark: 'Catppuccin Mocha', light: 'Catppuccin Latte' },
        },
      },
      diagramsDir: path.join(appDir, 'diagrams'),
      moduleExports: previews.moduleExports,
      pageInputs: previews.inputs,
      preprocess: previews.preprocess,
      toMarkdown,
    }),
    siteFiles({ appDir }),
    landingInstall(INSTALL_CODE),
    tanstackStart({
      pages: pages.map((page) => ({ path: page })),
      prerender: {
        autoSubfolderIndex: true,
        crawlLinks: true,
        enabled: true,
        failOnError: true,
        // The development tools under `routes/dev` answer 404 outside `vite dev`. A relative link, as typedoc writes
        // between the generated API pages, reaches the crawler unresolved; every page it could name is in `pages`.
        filter: (page) => page.path.startsWith('/') && !page.path.startsWith('/dev/'),
        // A bare example is a frame for its preview, kept out of search with `noindex`.
        onSuccess: ({ page }) =>
          page.path.startsWith('/blocks') || page.path.startsWith('/view/')
            ? { sitemap: { exclude: true } }
            : undefined,
      },
      router: { routeFileIgnorePattern: '__tests__' },
      sitemap: { enabled: true, host: 'https://gentleduck.org' },
      srcDirectory: '.',
    }),
    nitro({
      hooks: {
        // The chat and MCP routes read the docs' MDX at request time, from `content/docs` in the server's working
        // directory, which on Vercel is the function's own folder.
        compiled: (app) =>
          cp(path.join(appDir, 'content/docs'), path.join(app.options.output.serverDir, 'content/docs'), {
            filter: (source) => !path.extname(source) || source.endsWith('.mdx'),
            recursive: true,
          }),
      },
      routeRules: redirects,
    }),
    react(),
    tailwindcss(),
  ],
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            // Each icon and each primitive helper was its own file, most under 2KB. Icons import none of one another
            // and the core is one chunk, so neither can be loaded in a cycle. Merging the primitives themselves did,
            // and ran a chunk before React was defined. Past 5KB the icon chunks carry icons a page never draws.
            codeSplitting: {
              groups: [
                {
                  name: 'react',
                  priority: 3,
                  test: /[\\/]node_modules[\\/](\.bun[\\/][^\\/]+[\\/]node_modules[\\/])?(react|react-dom|scheduler)[\\/]/,
                },
                {
                  entriesAware: true,
                  entriesAwareMergeThreshold: 5 * 1024,
                  name: 'icons',
                  priority: 2,
                  test: /[\\/]lucide-react[\\/]/,
                },
                {
                  name: 'core',
                  priority: 1,
                  test: /[\\/]packages[\\/](duck-primitives[\\/]dist[\\/](libs|hooks)|duck-hooks[\\/]dist|duck-libs[\\/]dist)[\\/]/,
                },
              ],
            },
          },
        },
      },
    },
  },
  resolve: { alias: [{ find: /^~\//, replacement: `${appDir}/` }] },
  // The share-image route reaches resvg, whose native `.node` binary the dev dependency scan cannot bundle.
  optimizeDeps: { exclude: ['@resvg/resvg-js'] },
  // A Cloudflare quick tunnel names a new subdomain on every run.
  server: { allowedHosts: ['.trycloudflare.com'] },
})
