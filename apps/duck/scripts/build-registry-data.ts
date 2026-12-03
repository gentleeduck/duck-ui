/**
 * Writes what the blocks, charts and view pages show to `generated/`: each block's files, file tree and
 * highlighted source, a light index of every registry item, and the highlighted install snippets. The pages
 * import these, so they render the same in the browser and in the prerender, with no server to ask.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { MCP_SETUP_CODE, SKILLS_INSTALL_CODE } from '~/config/snippets'
import { createFileTreeForRegistryItemFiles, getRegistryItem } from '~/lib/get-registry-item'
import { highlightCode, highlightShell } from '~/lib/highlight-code'

interface IIndexEntry {
  name: string
  description?: string
  type: string
  categories?: string[]
}

const appDir = path.resolve(import.meta.dirname, '..')
const outDir = path.join(appDir, 'generated')
const index = JSON.parse(readFileSync(path.join(appDir, 'public/r/index.json'), 'utf8')) as IIndexEntry[]

rmSync(outDir, { force: true, recursive: true })
mkdirSync(path.join(outDir, 'registry'), { recursive: true })

writeFileSync(
  path.join(outDir, 'registry-index.json'),
  JSON.stringify(
    index.map(({ categories, description, name, type }) => ({
      categories,
      description: description ?? '',
      name,
      type,
    })),
  ),
)

let written = 0
for (const entry of index.filter((item) => item.type === 'registry:block')) {
  const item = await getRegistryItem(entry.name)
  if (!item?.files) continue
  const highlightedFiles = await Promise.all(
    item.files.map(async (file) => ({ ...file, highlightedContent: await highlightCode(file.content ?? '') })),
  )
  const tree = createFileTreeForRegistryItemFiles(item.files)
  writeFileSync(path.join(outDir, 'registry', `${entry.name}.json`), JSON.stringify({ highlightedFiles, item, tree }))
  written += 1
}

writeFileSync(
  path.join(outDir, 'snippets.json'),
  JSON.stringify({
    mcpSetup: await highlightShell(MCP_SETUP_CODE),
    skillsInstall: await highlightShell(SKILLS_INSTALL_CODE),
  }),
)

console.log(`[registry-data] ${written} blocks, ${index.length} index entries -> ${path.relative(appDir, outDir)}`)
