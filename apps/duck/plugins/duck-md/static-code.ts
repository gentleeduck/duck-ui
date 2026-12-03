import type { Node } from 'estree'

type AnyNode = Node & { start: number; end: number }

interface IEdit {
  start: number
  end: number
  text: string
}

const ESCAPES: Record<string, string> = { '"': '&quot;', '&': '&amp;', '<': '&lt;', '>': '&gt;' }
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => ESCAPES[char] ?? char)

function isJsxCall(node: AnyNode | null | undefined): node is AnyNode & { type: 'CallExpression' } {
  return (
    node?.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    (node.callee.name === 'jsx' || node.callee.name === 'jsxs')
  )
}

function propertyName(node: AnyNode) {
  if (node.type !== 'Property' || node.computed) return undefined
  if (node.key.type === 'Identifier') return node.key.name
  if (node.key.type === 'Literal' && typeof node.key.value === 'string') return node.key.value
  return undefined
}

function tagOf(node: AnyNode) {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value
  if (
    node.type === 'MemberExpression' &&
    node.object.type === 'Identifier' &&
    node.object.name === '_components' &&
    node.property.type === 'Identifier'
  )
    return node.property.name
  return undefined
}

// One element of a highlighted block as HTML, or undefined when any part of it is not static.
function toHtml(node: AnyNode): string | undefined {
  if (node.type === 'Literal' && typeof node.value === 'string') return escapeHtml(node.value)
  if (node.type === 'ArrayExpression') {
    const parts = node.elements.map((element) => (element ? toHtml(element as AnyNode) : undefined))
    return parts.every((part) => part !== undefined) ? parts.join('') : undefined
  }
  if (!isJsxCall(node)) return undefined
  const [type, props] = node.arguments as AnyNode[]
  const tag = type && tagOf(type)
  if (!tag || !/^[a-z]+$/.test(tag) || props?.type !== 'ObjectExpression') return undefined

  let attributes = ''
  let children = ''
  for (const property of props.properties as AnyNode[]) {
    const name = propertyName(property)
    if (!name || property.type !== 'Property') return undefined
    const value = property.value as AnyNode
    if (name === 'children') {
      const html = toHtml(value)
      if (html === undefined) return undefined
      children = html
    } else if (name === 'style') {
      if (value.type !== 'ObjectExpression') return undefined
      const declarations: string[] = []
      for (const entry of value.properties as AnyNode[]) {
        const key = propertyName(entry)
        const literal = entry.type === 'Property' ? (entry.value as AnyNode) : undefined
        if (!key || literal?.type !== 'Literal' || typeof literal.value !== 'string') return undefined
        declarations.push(`${key}:${literal.value}`)
      }
      attributes += ` style="${escapeHtml(declarations.join(';'))}"`
    } else if (value.type === 'Literal' && (typeof value.value === 'string' || typeof value.value === 'number')) {
      attributes += ` ${name === 'className' ? 'class' : name}="${escapeHtml(String(value.value))}"`
    } else return undefined
  }
  return `<${tag}${attributes}>${children}</${tag}>`
}

/**
 * Turns the token tree inside each highlighted `<code data-language>` into one HTML string. The tree is a
 * `jsx()` call per token, so a 33 KB page compiled to 533 KB; as a string it is plain markup the browser
 * parses once and React never walks.
 */
export function staticCodeEdits(program: AnyNode): IEdit[] {
  const edits: IEdit[] = []
  const visit = (node: AnyNode | null | undefined) => {
    if (!node || typeof node !== 'object') return
    if (isJsxCall(node)) {
      const [type, props] = node.arguments as AnyNode[]
      if (type && tagOf(type) === 'code' && props?.type === 'ObjectExpression') {
        const properties = props.properties as AnyNode[]
        const fenced = properties.some((property) => propertyName(property) === 'data-language')
        const children = properties.find((property) => propertyName(property) === 'children')
        if (fenced && children?.type === 'Property') {
          const html = toHtml(children.value as AnyNode)
          if (html !== undefined) {
            edits.push({
              end: children.end,
              start: children.start,
              text: `dangerouslySetInnerHTML: { __html: ${JSON.stringify(html)} }`,
            })
            return
          }
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) for (const child of value) visit(child as AnyNode)
      else if (value && typeof value === 'object' && 'type' in value) visit(value as AnyNode)
    }
  }
  visit(program)
  return edits
}

export function applyEdits(code: string, edits: IEdit[]) {
  let out = code
  for (const edit of [...edits].sort((a, b) => b.start - a.start))
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end)
  return out
}
