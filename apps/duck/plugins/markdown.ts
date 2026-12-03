import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { frontmatterOf } from './duck-md/content.ts'

interface IRegistryFile {
  path: string
  target?: string
  content?: string
}

interface IRegistryItem {
  name: string
  source?: string
  files?: IRegistryFile[]
}

const LANG_BY_EXT: Record<string, string> = {
  '.css': 'css',
  '.js': 'javascript',
  '.json': 'json',
  '.jsx': 'jsx',
  '.md': 'markdown',
  '.mdx': 'mdx',
  '.ts': 'typescript',
  '.tsx': 'tsx',
}

const PREVIEW_TAG =
  /<(ComponentPreview|ComponentSource)\b([^>]*?)\/>|<(ComponentPreview|ComponentSource)\b([^>]*?)>([\s\S]*?)<\/\3>/g
const UNWRAP = [
  'Tabs',
  'TabsList',
  'TabsTrigger',
  'TabsContent',
  'Steps',
  'Step',
  'Callout',
  'Accordion',
  'AccordionItem',
  'AccordionTrigger',
  'AccordionContent',
]
const REMOVE = ['MermaidDiagram', 'LinkedCard']
// An attribute in braces may hold `>`, as a Mermaid chart's `-->` does; a bare `>` still ends the tag.
const ATTRS = '(?:[^>{]|\\{`[\\s\\S]*?`\\}|\\{[^}]*\\})*'

/** The markdown a page serves at `/<permalink>.md`: its prose, with each preview's source in place of the preview. */
export function createMarkdown({ appDir, repoDir }: { appDir: string; repoDir: string }) {
  const indexFile = path.join(appDir, 'public/r/index.json')
  let registry: { read: number; items: Map<string, IRegistryItem> } | undefined
  const registryItem = (name: string) => {
    const read = statSync(indexFile).mtimeMs
    if (registry?.read !== read) {
      const items = JSON.parse(readFileSync(indexFile, 'utf8')) as IRegistryItem[]
      registry = { items: new Map(items.map((item) => [item.name, item])), read }
    }
    return registry.items.get(name)
  }

  const registrySource = (name: string) => {
    const item = registryItem(name)
    if (!item?.files) return undefined
    const blocks = item.files.flatMap((file) => {
      const absolute = path.join(repoDir, 'packages', (item.source ?? '').replace(/^\//, ''), file.path)
      const source = file.content ?? (existsSync(absolute) ? readFileSync(absolute, 'utf8') : undefined)
      if (source === undefined) return []
      const importPath = (file.target ?? file.path).replace(/\.[^.]+$/, '')
      const lang = LANG_BY_EXT[path.extname(file.path)] ?? 'tsx'
      return [
        `\`\`\`${lang} title="${file.target ?? file.path}"\n// import from your project: import Demo from '@/${importPath}'\n${source.trimEnd()}\n\`\`\``,
      ]
    })
    return blocks.length ? blocks.join('\n\n') : undefined
  }

  const inlineSources = (body: string) => {
    // A preview inside a fence is an example of the tag, not one to render.
    const fences = Array.from(body.matchAll(/```[\s\S]*?```/g), (match) => [match.index, match.index + match[0].length])
    const inFence = (offset: number) => fences.some(([start = 0, end = 0]) => offset >= start && offset < end)
    return body.replace(PREVIEW_TAG, (match, _self, selfAttrs, _pair, pairAttrs, _inner, offset: number) => {
      if (inFence(offset)) return match
      const name = /name\s*=\s*"([^"]*)"/.exec(selfAttrs ?? pairAttrs ?? '')?.[1]
      return (name && registrySource(name)) ?? ''
    })
  }

  return (mdx: string) => stripJsx(inlineSources(frontmatterOf(mdx).body))
}

function stripJsx(body: string) {
  // Stash fenced and inline code so the JSX-stripping patterns can't reach inside it.
  const blocks: string[] = []
  const stash = (code: string) => `__CODE_BLOCK_${blocks.push(code) - 1}__`
  let out = body
    .replace(/```[\s\S]*?```/g, stash)
    .replace(/`[^`\n]+`/g, stash)
    .replace(/^import\s+.*$/gm, '')
  for (const tag of UNWRAP) out = out.replace(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'g'), '$1')
  for (const tag of REMOVE)
    out = out
      .replace(new RegExp(`<${tag}[^>]*>[\\s\\S]*?<\\/${tag}>`, 'g'), '')
      .replace(new RegExp(`<${tag}\\b${ATTRS}\\/>`, 'g'), '')
  out = out
    // Not `[\s\S]*?`: a `<x` with no `/>` of its own would run on to the next one and take the text between.
    .replace(new RegExp(`<\\w+${ATTRS}\\/>`, 'g'), '')
    .replace(/^\s*<\/?\w+[^>]*>\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return `${out.replace(/__CODE_BLOCK_(\d+)__/g, (_, id: string) => blocks[Number(id)] ?? '')}\n`
}
