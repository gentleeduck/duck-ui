import type * as React from 'react'
import { createSlot } from '../slot'

const NODES = [
  'a',
  'button',
  'div',
  'form',
  'h2',
  'h3',
  'img',
  'input',
  'label',
  'li',
  'nav',
  'ol',
  'p',
  'select',
  'span',
  'svg',
  'ul',
] as const

type Node = (typeof NODES)[number]

// Tag window once at module init (devtools/feature-detection signal); not per-render.
if (typeof window !== 'undefined') {
  ;(window as unknown as Record<symbol, boolean>)[Symbol.for('gentleduck-ui')] = true
}

const slots: Partial<Record<Node, React.ElementType>> = {}

/**
 * What `Primitive[node]` renders, for a component that renders it in place of `Primitive[node]` and so costs one
 * fiber fewer per element. Its own slots, made on first use, keep it out of a bundle that never calls it, and its own
 * file keeps every `Primitive` component out of a bundle that only calls it.
 */
function primitiveElement(node: Node, asChild: boolean | undefined): React.ElementType {
  if (!asChild) return node
  const slot = slots[node] ?? createSlot(`Primitive.${node}`)
  slots[node] = slot
  return slot
}

export type { Node }
export { NODES, primitiveElement }
