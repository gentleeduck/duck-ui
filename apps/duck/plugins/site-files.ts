import path from 'node:path'
import type { Plugin } from 'vite'
import { type IDoc, readDocs } from './duck-md/content.ts'

const SITE = 'https://gentleduck.org'

function llmsTxt(docs: IDoc[]) {
  const lines = [
    '# gentleduck documentation',
    '',
    '> Headless primitives, styled components, a CLI and the rest of the gentleduck packages for React.',
    '',
    `## MCP server: ${SITE}/api/mcp`,
    '',
    '## Docs',
    '',
  ]
  for (const doc of docs) {
    lines.push(
      `- [${doc.title}](${SITE}/${doc.permalink}): ${doc.description}`,
      `  - Markdown: ${SITE}/${doc.permalink}.md`,
    )
  }
  return `${lines.join('\n')}\n`
}

/** `llms.txt`, written once at build as a static file and served the same way in dev. */
export function siteFiles({ appDir }: { appDir: string }): Plugin {
  const docs = () => readDocs(path.join(appDir, 'content'))
  return {
    name: 'site-files',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/llms.txt') return next()
        response.setHeader('content-type', 'text/plain; charset=utf-8')
        response.end(llmsTxt(docs()))
      })
    },
    generateBundle() {
      if (this.environment?.name !== 'client') return
      this.emitFile({ fileName: 'llms.txt', source: llmsTxt(docs()), type: 'asset' })
    },
  }
}
