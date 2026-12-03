import remarkFrontmatter from 'remark-frontmatter'
import remarkMdx from 'remark-mdx'
import remarkParse from 'remark-parse'
import remarkStringify from 'remark-stringify'
import { unified } from 'unified'

const processor = unified()
  .use(remarkParse)
  .use(remarkFrontmatter, ['yaml', 'toml'])
  .use(remarkMdx)
  .use(remarkStringify)

/**
 * The same round trip `duck-md build` gives every page before compiling: parsed and printed by remark, then
 * dedented, since remark indents a JSX element's children and the compiler would read an indented fence inside
 * one as indented code. Ported from `@gentleduck/md`'s build, so a page compiles from the input it always has,
 * including its fallback: a page remark cannot parse compiles from its source as written.
 */
export function normalizeMdx(mdx: string) {
  try {
    return dedentJsxFlowChildren(String(processor.processSync(mdx)))
  } catch {
    return mdx
  }
}

function dedentJsxFlowChildren(src: string): string {
  const lines = src.split('\n')
  const out: string[] = new Array(lines.length)
  let depth = 0
  let inFence = false
  let fenceMarker = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.replace(/^\s+/, '')

    if (!inFence) {
      const open = trimmed.match(/^(`{3,}|~{3,})/)
      if (open) {
        out[i] = stripUpTo(line, depth * 2)
        inFence = true
        fenceMarker = open[1]
        continue
      }
    } else {
      const close = trimmed.match(/^(`{3,}|~{3,})\s*$/)
      if (close && close[1][0] === fenceMarker[0] && close[1].length >= fenceMarker.length) {
        out[i] = stripUpTo(line, depth * 2)
        inFence = false
        fenceMarker = ''
        continue
      }
    }

    if (inFence) {
      out[i] = stripUpTo(line, depth * 2)
      continue
    }

    // Match BOTH Capitalised (`<LinkedCard>`) and lowercase host tags
    // (`<div>`, `<svg>`) - mdast-mdx-jsx indents children of both, so
    // missing lowercase here leaves a 4-space residue that CommonMark
    // reclassifies as an indented code block (e.g. `<title>` / `<path>`
    // inside `<svg>` rendered as plaintext).
    const openMatch = trimmed.match(/^<([A-Za-z][\w-]*)\b[^\n]*?(\/?)>/)
    const closeOnlyMatch = /^<\/([A-Za-z][\w-]*)>\s*$/.exec(trimmed)

    if (closeOnlyMatch && depth > 0) {
      depth--
      out[i] = stripUpTo(line, depth * 2)
      continue
    }
    out[i] = stripUpTo(line, depth * 2)
    if (openMatch && openMatch[2] !== '/') {
      const tag = openMatch[1]
      // `<Tag>...</Tag>` single-line is balanced; don't bump depth.
      const balanced = new RegExp(`</${tag}>\\s*$`).test(trimmed)
      if (!balanced) depth++
    }
  }

  return out.join('\n')
}

/** Remove up to `n` leading spaces from `line`. */
function stripUpTo(line: string, n: number): string {
  let i = 0
  while (i < n && i < line.length && line.charAt(i) === ' ') i++
  return line.slice(i)
}
