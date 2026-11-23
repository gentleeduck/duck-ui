import * as React from 'react'
import { createSlot } from '../slot'
import { NODES, type Node } from './primitive-element'
import type { IPrimitive } from './primitive-elements.types'

type Primitives = { [E in Node]: IPrimitive.IComponent<E> }

function createPrimitive<E extends Node>(node: E): IPrimitive.IComponent<E> {
  const Slot = createSlot(`Primitive.${node}`)

  const PrimitiveNode = React.forwardRef<React.ComponentRef<E>, IPrimitive.IPropsWithRef<E>>(
    ({ asChild, ...primitiveProps }, forwardedRef) => {
      const Comp = (asChild ? Slot : node) as React.ElementType
      return <Comp {...primitiveProps} ref={forwardedRef} />
    },
  )

  PrimitiveNode.displayName = `Primitive.${node}`

  return PrimitiveNode as unknown as IPrimitive.IComponent<E>
}

const Primitive = {} as Primitives

for (const node of NODES) {
  Primitive[node] = createPrimitive(node)
}

export { Primitive, Primitive as Root }
