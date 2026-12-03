import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import type { CompileOutput, TocItem } from '@gentleduck/md'

export type IPageOutput = Pick<CompileOutput, 'body' | 'diagnostics' | 'toc'>

export interface ICompiledPage {
  output: IPageOutput
  /** What the page's preprocessing warned about, said again each time the page is served from the cache. */
  warnings: string[]
}

export interface IPageCacheOptions {
  /** Where each page's compiled output is kept between runs. */
  dir: string
  contentDir: string
  /** Everything besides the page's own text that its output depends on. */
  fingerprint: () => string
  compile: (file: string, mdx: string) => ICompiledPage
}

/**
 * Each page compiled once and kept on disk under a hash of its text and the fingerprint, so a restart or a saved page
 * compiles only what changed. All 548 pages take 9s to compile.
 */
export function createPageCache(options: IPageCacheOptions) {
  const headings = new Map<string, { key: string; toc: TocItem[] }>()
  const entryFile = (file: string) =>
    path.join(options.dir, `${path.relative(options.contentDir, file).replaceAll(path.sep, '__')}.json`)
  const keyOf = (file: string) =>
    createHash('sha256').update(options.fingerprint()).update(readFileSync(file)).digest('hex')

  const page = (file: string, key = keyOf(file)): ICompiledPage => {
    const stored = entryFile(file)
    if (existsSync(stored)) {
      const entry: ICompiledPage & { key: string } = JSON.parse(readFileSync(stored, 'utf8'))
      if (entry.key === key) {
        headings.set(file, { key, toc: entry.output.toc })
        return entry
      }
    }
    const compiled = options.compile(file, readFileSync(file, 'utf8'))
    mkdirSync(options.dir, { recursive: true })
    writeFileSync(stored, JSON.stringify({ key, ...compiled }))
    headings.set(file, { key, toc: compiled.output.toc })
    return compiled
  }

  return {
    page: (file: string) => page(file),
    toc(file: string) {
      const key = keyOf(file)
      const held = headings.get(file)
      return held?.key === key ? held.toc : page(file, key).output.toc
    },
    forget(file: string) {
      headings.delete(file)
      rmSync(entryFile(file), { force: true })
    },
  }
}
