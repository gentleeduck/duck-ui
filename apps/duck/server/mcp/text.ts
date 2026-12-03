export function parseFrontmatter(content: string): { title: string; description: string; body: string } {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { title: '', description: '', body: content }

  const frontmatter = match[1] ?? ''
  const body = match[2] ?? ''

  const title = frontmatter.match(/^title:\s*(.+)$/m)?.[1]?.trim() ?? ''
  const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? ''

  return { title, description, body }
}

/** Strip JSX, imports, and mermaid components to leave plain markdown. */
export function stripMdxSyntax(body: string): string {
  const unwrapComponents = ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent', 'Steps', 'Step']
  const removeComponents = ['MermaidDiagram', 'ComponentSource', 'ComponentPreview']

  let stripped = body.replace(/^import\s+.*$/gm, '')

  for (const component of unwrapComponents) {
    stripped = stripped.replace(new RegExp(`<${component}[^>]*>([\\s\\S]*?)<\\/${component}>`, 'g'), '$1')
  }

  for (const component of removeComponents) {
    stripped = stripped.replace(new RegExp(`<${component}[^>]*>[\\s\\S]*?<\\/${component}>`, 'g'), '')
  }

  return stripped
    .replace(/<\w+[\s\S]*?\/>/g, '')
    .replace(/^\s*<\/?\w+[^>]*>\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function extractCodeBlocks(body: string): string[] {
  const blocks: string[] = []
  const regex = /```(\w*)\n([\s\S]*?)```/g
  let match: RegExpExecArray | null = regex.exec(body)
  while (match !== null) {
    const lang = match[1] ?? ''
    const code = (match[2] ?? '').trim()
    blocks.push(`\`\`\`${lang}\n${code}\n\`\`\``)
    match = regex.exec(body)
  }
  return blocks
}

/** Headings + first paragraph under each — compact summary. */
export function extractSummary(cleanBody: string): string {
  const lines = cleanBody.split('\n')
  const summary: string[] = []
  let collecting = false

  for (const line of lines) {
    if (line.startsWith('#')) {
      summary.push(line)
      collecting = true
    } else if (collecting && line.trim()) {
      summary.push(line)
      collecting = false
    }
  }

  return summary.join('\n')
}

/** The line that first `matches`, with one line either side, joined and cut to 200 characters. Empty when none does. */
export function snippetAround(body: string, matches: (lineLower: string) => boolean): string {
  const lines = body.split('\n')
  const index = lines.findIndex((line) => matches(line.toLowerCase()))
  if (index === -1) return ''
  return lines
    .slice(Math.max(0, index - 1), Math.min(lines.length, index + 2))
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ')
    .slice(0, 200)
}

/** A changelog page is one `## <version>` section per release, newest first. */
export function splitReleases(cleanBody: string): { heading: string; body: string }[] {
  const releases: { heading: string; lines: string[] }[] = []
  for (const line of cleanBody.split('\n')) {
    const heading = line.match(/^##\s+(.+)/)?.[1]
    if (heading) releases.push({ heading: heading.trim(), lines: [] })
    else releases.at(-1)?.lines.push(line)
  }
  return releases.map((r) => ({ body: r.lines.join('\n').trim(), heading: r.heading }))
}

export function extractSection(
  cleanBody: string,
  sectionName: string,
): { found: boolean; content: string; headings: string[] } {
  const sectionLower = sectionName.toLowerCase()
  const lines = cleanBody.split('\n')
  const sectionLines: string[] = []
  const headings: string[] = []
  let capturing = false
  let sectionLevel = 0

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/)
    if (headingMatch) {
      headings.push(line)
      const level = headingMatch[1]?.length ?? 0
      const text = headingMatch[2]?.toLowerCase() ?? ''
      if (text.includes(sectionLower)) {
        capturing = true
        sectionLevel = level
        sectionLines.push(line)
        continue
      }
      if (capturing && level <= sectionLevel) break
    }
    if (capturing) sectionLines.push(line)
  }

  return {
    found: sectionLines.length > 0,
    content: sectionLines.join('\n').trim(),
    headings,
  }
}
