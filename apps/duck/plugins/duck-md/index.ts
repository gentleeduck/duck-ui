import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { type CompileOptions, compile, type TocItem } from '@gentleduck/md'
import type { Node } from 'estree'
import { type Plugin, parseAst, type ViteDevServer } from 'vite'
import { createPageCache, type IPageOutput } from './cache.ts'
import { type IDoc, readDocs } from './content.ts'
import { normalizeMdx } from './normalize.ts'
import { applyEdits, staticCodeEdits } from './static-code.ts'

export type { IDoc, IDocLinks } from './content.ts'

export interface IDuckMdOptions {
  appDir: string
  compile: CompileOptions
  /** Where the rendered diagram SVGs are written and read back, so a build with no `mmdc` still has them. */
  diagramsDir: string
  /** Turns a page's MDX into the markdown served at `/<permalink>.md`. */
  toMarkdown: (mdx: string, doc: IDoc) => string
  /** Rewrites a page's MDX before it compiles. */
  preprocess?: (mdx: string, file: string, warn: (message: string) => void) => string
  /** Extra statements for a page's module, such as an export naming what it imports. */
  moduleExports?: (mdx: string, file: string) => string[]
  /** Files `preprocess` and `moduleExports` read besides the page, so a change to one recompiles every page. */
  pageInputs?: string[]
}

const DOCS = 'virtual:duck-md/docs'
const PACKAGES = 'virtual:duck-md/packages'
const PACKAGE = 'virtual:duck-md/package/'
const SEARCH = 'virtual:duck-md/search'
const resolved = (id: string) => `\0${id}`

export interface ISearchEntry
  extends Pick<IDoc, 'component' | 'order' | 'package' | 'permalink' | 'section' | 'title'> {
  toc: TocItem[]
}

export function duckMd(options: IDuckMdOptions): Plugin {
  const contentDir = path.join(options.appDir, 'content')
  const cacheDir = path.join(options.appDir, 'node_modules/.cache/duck-md')
  const svgDir = path.join(cacheDir, 'svg')
  const compileOptions: CompileOptions = {
    ...options.compile,
    mermaid: { ...options.compile.mermaid, outputDir: options.diagramsDir },
  }
  let docs: IDoc[] | undefined
  let server: ViteDevServer | undefined
  const allDocs = () => {
    docs ??= readDocs(contentDir)
    return docs
  }

  // The config's own files carry the preprocessing and the compile options, so a change to one recompiles every page.
  let configFiles: string[] = []
  let fingerprint: string | undefined
  let compiled = 0
  const pages = createPageCache({
    compile: (file, mdx) => {
      compiled++
      const warnings: string[] = []
      const source = options.preprocess ? options.preprocess(mdx, file, (message) => warnings.push(message)) : mdx
      const { body, diagnostics, toc } = compile(normalizeMdx(source), compileOptions)
      return { output: { body, diagnostics, toc }, warnings }
    },
    contentDir,
    dir: path.join(cacheDir, 'pages'),
    fingerprint: () => {
      if (fingerprint) return fingerprint
      const duckMd = path.dirname(createRequire(path.join(options.appDir, 'package.json')).resolve('@gentleduck/md'))
      const hash = createHash('sha256').update(JSON.stringify(compileOptions))
      for (const file of [path.join(duckMd, 'package.json'), ...configFiles, ...(options.pageInputs ?? [])])
        hash.update(readFileSync(file))
      fingerprint = hash.digest('hex')
      return fingerprint
    },
  })

  const compilePage = (file: string, warn: (message: string) => void) => {
    const { output, warnings } = pages.page(file)
    for (const warning of warnings) warn(warning)
    const where = path.relative(options.appDir, file)
    for (const diagnostic of output.diagnostics) {
      const line = `${where}${diagnostic.line ? `:${diagnostic.line}` : ''} ${diagnostic.code} ${diagnostic.message}`
      if (diagnostic.severity === 'error' || diagnostic.severity === 'bug') throw new Error(line)
      warn(line)
    }
    return output
  }

  const toModule = (output: IPageOutput, file: string) => {
    const wrapped = `const __mdx = (function () {\n${output.body}\n})({ Fragment, jsx, jsxs })`
    const program = parseAst(wrapped) as unknown as Node & { start: number; end: number }
    const svgImports: string[] = []
    const edits = [...staticCodeEdits(program), ...diagramEdits(program, svgDir, svgImports)]
    return [
      `import { Fragment, jsx, jsxs } from 'react/jsx-runtime'`,
      ...svgImports,
      ...(options.moduleExports?.(readFileSync(file, 'utf8'), file) ?? []),
      `export const toc = ${JSON.stringify(output.toc)}`,
      applyEdits(wrapped, edits),
      'export default __mdx.default',
    ].join('\n')
  }

  const searchModule = () => {
    const entries: ISearchEntry[] = allDocs().map((doc) => {
      const { component, order, permalink, section, title } = doc
      const entry: ISearchEntry = { package: doc.package, permalink, title, toc: [] }
      if (component) entry.component = component
      if (order !== undefined) entry.order = order
      if (section) entry.section = section
      try {
        entry.toc = pages.toc(path.join(options.appDir, doc.file))
      } catch {}
      return entry
    })
    return `export const searchEntries = ${JSON.stringify(entries)}`
  }

  const markdownOf = (doc: IDoc) => options.toMarkdown(readFileSync(path.join(options.appDir, doc.file), 'utf8'), doc)

  return {
    name: 'duck-md',
    enforce: 'pre',

    configResolved(config) {
      configFiles = config.configFileDependencies
    },

    resolveId(id) {
      if (id === DOCS || id === PACKAGES || id === SEARCH || id.startsWith(PACKAGE)) return resolved(id)
    },

    load(id) {
      if (id === resolved(DOCS)) return `export const docs = ${JSON.stringify(allDocs())}`
      if (id === resolved(SEARCH)) return searchModule()
      if (id === resolved(PACKAGES)) {
        const names = [...new Set(allDocs().map((doc) => doc.package))]
        const loaders = names.map((name) => `${JSON.stringify(name)}: () => import(${JSON.stringify(PACKAGE + name)})`)
        return `export const packages = { ${loaders.join(', ')} }`
      }
      if (id.startsWith(resolved(PACKAGE))) {
        const name = id.slice(resolved(PACKAGE).length)
        return `export const docs = ${JSON.stringify(allDocs().filter((doc) => doc.package === name))}`
      }
    },

    transform(_code, id) {
      const file = id.split('?')[0] ?? id
      if (!file.endsWith('.mdx') || !file.startsWith(contentDir)) return
      return {
        code: toModule(
          compilePage(file, (message) => this.warn(message)),
          file,
        ),
        map: null,
      }
    },

    configureServer(dev) {
      server = dev
      const prepare = (file: string) => {
        try {
          pages.toc(file)
        } catch (error) {
          dev.config.logger.warn(`${path.relative(options.appDir, file)} ${error}`)
        }
      }
      const prepareAll = () => {
        const started = performance.now()
        compiled = 0
        for (const doc of allDocs()) prepare(path.join(options.appDir, doc.file))
        const seconds = ((performance.now() - started) / 1000).toFixed(1)
        dev.config.logger.info(`duck-md: ${allDocs().length} pages ready in ${seconds}s, ${compiled} compiled`)
      }
      const invalidateVirtual = () => {
        for (const mod of server?.moduleGraph.idToModuleMap.values() ?? [])
          if (mod.id?.startsWith('\0virtual:duck-md/')) server?.moduleGraph.invalidateModule(mod)
      }
      const refresh = (file: string) => {
        if (!file.startsWith(contentDir) || !file.endsWith('.mdx')) return
        docs = undefined
        if (existsSync(file)) prepare(file)
        else pages.forget(file)
        invalidateVirtual()
      }
      const recompilePages = (file: string) => {
        if (!options.pageInputs?.includes(file)) return
        fingerprint = undefined
        prepareAll()
        invalidateVirtual()
        for (const environment of Object.values(dev.environments))
          for (const mod of environment.moduleGraph.idToModuleMap.values())
            if (mod.file?.startsWith(contentDir) && mod.file.endsWith('.mdx'))
              environment.moduleGraph.invalidateModule(mod)
        dev.ws.send({ type: 'full-reload' })
      }
      prepareAll()
      dev.watcher.add(options.pageInputs ?? [])
      for (const event of ['add', 'unlink', 'change'] as const) {
        dev.watcher.on(event, refresh)
        dev.watcher.on(event, recompilePages)
      }
      dev.middlewares.use((request, response, next) => {
        const url = request.url?.split('?')[0] ?? ''
        if (!url.endsWith('.md')) return next()
        const doc = allDocs().find((entry) => `/${entry.permalink}.md` === url)
        if (!doc) return next()
        response.setHeader('content-type', 'text/markdown; charset=utf-8')
        response.end(markdownOf(doc))
      })
    },

    generateBundle() {
      if (this.environment?.name !== 'client') return
      for (const doc of allDocs())
        this.emitFile({ fileName: `${doc.permalink || 'index'}.md`, source: markdownOf(doc), type: 'asset' })
    },
  }
}

/**
 * Moves each rendered diagram out of the page module into its own SVG file the diagram fetches when it
 * mounts, with its size, so the space it will take is held while it loads. Inline, 584 diagrams were 15.9 MB
 * of the compiled pages, though none of it reaches the HTML.
 */
function diagramEdits(program: Node, svgDir: string, imports: string[]) {
  const edits: { start: number; end: number; text: string }[] = []
  const visit = (node: Node | null | undefined) => {
    if (!node || typeof node !== 'object') return
    if (
      node.type === 'Property' &&
      !node.computed &&
      node.key.type === 'Identifier' &&
      /Svg$/.test(node.key.name) &&
      node.value.type === 'Literal' &&
      typeof node.value.value === 'string' &&
      node.value.value.startsWith('<svg')
    ) {
      const svg = node.value.value
      const name = `${createHash('sha256').update(svg).digest('hex').slice(0, 16)}.svg`
      const file = path.join(svgDir, name)
      if (!existsSync(file)) {
        mkdirSync(svgDir, { recursive: true })
        writeFileSync(file, svg)
      }
      const local = `__diagram${imports.length}`
      imports.push(`import ${local} from ${JSON.stringify(`${file}?url`)}`)
      const { start, end } = node as unknown as { start: number; end: number }
      const key = node.key.name.replace(/Svg$/, '')
      const size = viewBoxSize(svg)
      edits.push({ end, start, text: `${key}Src: ${local}${size ? `, ${key}Size: ${JSON.stringify(size)}` : ''}` })
      return
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) for (const child of value) visit(child as Node)
      else if (value && typeof value === 'object' && 'type' in value) visit(value as Node)
    }
  }
  visit(program)
  return edits
}

// Mermaid caps each diagram at its `viewBox` width with an inline `max-width`, which the two agree on for all 578.
function viewBoxSize(svg: string) {
  const box = svg.slice(0, svg.indexOf('>')).match(/viewBox="[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/)
  return box ? { height: Number(box[2]), width: Number(box[1]) } : undefined
}
