import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'

export interface IDocLinks {
  api?: string
  doc?: string
}

export interface IDoc {
  /** The page's URL path without its leading slash, such as `duck-ui/components/button`. */
  permalink: string
  /** The first folder under `content/docs`, such as `duck-ui`. */
  package: string
  /** The sidebar group the frontmatter names, such as `Forms`. */
  section?: string
  title: string
  description: string
  order?: number
  links?: IDocLinks
  component?: boolean
  /** The source path from the app's root, such as `content/docs/duck-ui/components/button.mdx`. */
  file: string
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

export function frontmatterOf(source: string) {
  const match = FRONTMATTER.exec(source)
  return {
    data: (match ? parse(match[1]) : {}) as Record<string, unknown>,
    body: match ? source.slice(match[0].length) : source,
  }
}

function permalinkOf(file: string) {
  return file
    .replace(/^.*?content\/docs\//, '')
    .replace(/\.mdx$/, '')
    .replace(/(^|\/)index$/, '')
}

export function readDocs(contentDir: string): IDoc[] {
  const docsDir = path.join(contentDir, 'docs')
  const files = readdirSync(docsDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
    .map((entry) => path.join(entry.parentPath, entry.name))

  return files
    .map((absolute) => {
      const file = path.relative(path.dirname(contentDir), absolute)
      const { data } = frontmatterOf(readFileSync(absolute, 'utf8'))
      const permalink = permalinkOf(file)
      if (typeof data.title !== 'string' || data.title.length > 99)
        throw new Error(`${file}: frontmatter needs a title of at most 99 characters`)
      if (typeof data.description !== 'string') throw new Error(`${file}: frontmatter needs a description`)
      const doc: IDoc = {
        description: data.description,
        file,
        package: permalink.split('/')[0] ?? '',
        permalink,
        title: data.title,
      }
      if (typeof data.section === 'string') doc.section = data.section
      if (typeof data.order === 'number') doc.order = data.order
      if (data.component === true) doc.component = true
      if (data.links && typeof data.links === 'object') doc.links = data.links as IDocLinks
      return doc
    })
    .sort((a, b) => a.permalink.localeCompare(b.permalink))
}
