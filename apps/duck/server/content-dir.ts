import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

// The working directory is the app in dev and in the prerender; a Netlify function runs from the repo root,
// with the docs shipped beside it by `included_files` in netlify.toml.
export const CONTENT_DIR =
  [join(process.cwd(), 'content', 'docs'), join(process.cwd(), 'apps', 'duck', 'content', 'docs')]
    .map((dir) => resolve(dir))
    .find((dir) => existsSync(dir)) ?? resolve(process.cwd(), 'content', 'docs')
