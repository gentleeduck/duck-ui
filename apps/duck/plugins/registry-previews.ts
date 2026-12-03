import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

const LANG_BY_EXT: Record<string, string> = {
  '.css': 'css',
  '.html': 'html',
  '.js': 'javascript',
  '.json': 'json',
  '.jsx': 'jsx',
  '.md': 'markdown',
  '.mdx': 'mdx',
  '.sh': 'bash',
  '.ts': 'typescript',
  '.tsx': 'tsx',
}

interface IRegistryEntry {
  name: string
  source?: string
  root_folder?: string
  files?: { path?: string } | { path?: string }[]
}

export interface IRegistryPreviewsOptions {
  appDir: string
  repoDir: string
}

/**
 * What the docs pages need from the registry: each `<ComponentPreview>` and `<ComponentSource>` filled
 * with its source code before compiling, and a page's `previews` export naming only the examples it shows,
 * so no page loads the other 934.
 */
export function registryPreviews({ appDir, repoDir }: IRegistryPreviewsOptions) {
  const packagesDir = path.join(repoDir, 'packages')
  const indexFile = path.join(appDir, 'public/r/index.json')
  let registry: { read: number; entries: Map<string, IRegistryEntry> } | undefined

  // Read again once `generate` rewrites the index, so a running dev server finds an example added after it started.
  const registryEntry = (name: string) => {
    const read = statSync(indexFile).mtimeMs
    if (registry?.read !== read) {
      const entries = JSON.parse(readFileSync(indexFile, 'utf8')) as IRegistryEntry[]
      registry = { entries: new Map(entries.map((entry) => [entry.name, entry])), read }
    }
    return registry.entries.get(name)
  }

  const previewFile = (name: string) => {
    const docsOnly = path.join(appDir, 'components/benchmarks', `${name}.tsx`)
    const entry = registryEntry(name)
    const files = Array.isArray(entry?.files) ? entry.files : entry?.files ? [entry.files] : []
    const src = files[0]?.path
    if (!src) return existsSync(docsOnly) ? docsOnly : undefined

    const candidates: string[] = []
    if (entry?.source) {
      const sourceDir = path.join(packagesDir, entry.source.replace(/^\/+/, ''))
      const rootless = entry.root_folder ? src.replace(new RegExp(`^${entry.root_folder}/`), '') : src
      candidates.push(
        path.join(sourceDir, path.basename(src)),
        path.join(sourceDir, rootless),
        path.join(sourceDir, src),
      )
    }
    candidates.push(
      path.join(packagesDir, 'registry-examples/src', src),
      path.join(packagesDir, 'registry-internals/src', src),
    )
    return candidates.map(withSiblingExtension).find((file) => existsSync(file))
  }

  const preview = (name: string) => {
    const file = previewFile(name)
    if (!file) return undefined
    const source = readFileSync(file, 'utf8')
      .replaceAll('@gentleduck/registry-ui', '~/components')
      .replaceAll('export default', 'export')
    return fence(source, 'tsx')
  }

  const source = (sourcePath: string) => {
    const resolved = path.join(repoDir, sourcePath)
    if (!existsSync(resolved)) return undefined
    const files = statSync(resolved).isDirectory()
      ? readdirSync(resolved)
          .map((entry) => path.join(resolved, entry))
          .filter((file) => statSync(file).isFile())
      : [resolved]
    return files
      .map((file) => fence(`// ${path.basename(file)}\n${readFileSync(file, 'utf8')}`, languageOf(file)))
      .join('\n\n')
  }

  const preprocess = (mdx: string, file: string, warn: (message: string) => void) =>
    replaceSelfClosing(mdx, ['ComponentPreview', 'ComponentSource'], (tag, attributes) => {
      const value = attribute(attributes, tag === 'ComponentPreview' ? 'name' : 'path')
      const code = value === undefined ? undefined : tag === 'ComponentPreview' ? preview(value) : source(value)
      if (code === undefined) {
        warn(`${path.relative(appDir, file)}: <${tag}> has no source for ${value ?? 'a missing attribute'}`)
        return undefined
      }
      return `<${tag}${attributes}>\n\n${code}\n\n</${tag}>`
    })

  const moduleExports = (mdx: string) => {
    const names = new Set<string>()
    replaceSelfClosing(mdx, ['ComponentPreview'], (_tag, attributes) => {
      const name = attribute(attributes, 'name')
      if (name) names.add(name)
      return undefined
    })
    const entries = [...names].flatMap((name) => {
      const file = previewFile(name)
      return file ? [`${JSON.stringify(name)}: () => import(${JSON.stringify(file)})`] : []
    })
    return [
      `import { lazy } from 'react'`,
      `const loaders = { ${entries.join(', ')} }`,
      `export const previews = Object.fromEntries(Object.entries(loaders).map(([name, load]) => [name, lazy(load)]))`,
      `export const preload = () => { for (const load of Object.values(loaders)) load().catch(() => undefined) }`,
    ]
  }

  return { inputs: [indexFile], moduleExports, preprocess }
}

function withSiblingExtension(file: string) {
  if (existsSync(file)) return file
  const swapped = file.endsWith('.tsx') ? `${file.slice(0, -4)}.ts` : file.endsWith('.ts') ? `${file}x` : file
  return existsSync(swapped) ? swapped : file
}

function languageOf(file: string) {
  return LANG_BY_EXT[path.extname(file)] ?? 'plaintext'
}

// A fence longer than any backtick run in the code, so a template literal cannot close it early.
function fence(code: string, lang: string) {
  const longest = Math.max(2, ...Array.from(code.matchAll(/`+/g), (match) => match[0].length))
  const marker = '`'.repeat(longest + 1)
  return `${marker}${lang}\n${code.replace(/\n$/, '')}\n${marker}`
}

function attribute(attributes: string, name: string) {
  return new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`)
    .exec(attributes)
    ?.slice(1)
    .find((v) => v !== undefined)
}

// Replaces each self-closing `<Tag ... />`, reading quoted and braced attribute values whole, since a
// className such as `[&>div]:h-40` holds a `>`.
function replaceSelfClosing(
  text: string,
  tags: string[],
  replace: (tag: string, attributes: string) => string | undefined,
) {
  const open = new RegExp(`<(${tags.join('|')})(?=[\\s/])`, 'g')
  let out = ''
  let last = 0
  for (let match = open.exec(text); match; match = open.exec(text)) {
    const tag = match[1]
    let i = match.index + match[0].length
    let quote = ''
    let depth = 0
    for (; i < text.length; i++) {
      const char = text[i]
      if (quote) {
        if (char === quote) quote = ''
      } else if (char === '"' || char === "'") quote = char
      else if (char === '{') depth++
      else if (char === '}') depth--
      else if (depth === 0 && char === '>') break
    }
    if (text[i - 1] !== '/') continue
    const attributes = text.slice(match.index + match[0].length, i - 1).replace(/\s+$/, '')
    const replacement = replace(tag, attributes)
    if (replacement === undefined) continue
    out += text.slice(last, match.index) + replacement
    last = i + 1
    open.lastIndex = last
  }
  return out + text.slice(last)
}
