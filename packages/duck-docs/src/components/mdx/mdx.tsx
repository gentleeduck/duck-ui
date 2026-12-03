'use client'

import type * as React from 'react'
import type { MdxComponentMap } from './mdx-component-registry.types'
import { mdxComponents } from './mdx-components-registry'

export type MdxContent = React.ComponentType<{ components?: MdxComponentMap }>

interface IMdxProps {
  /** A page's compiled MDX, the default export of its module. */
  content: MdxContent
  /** Components the page names beyond the docs set, such as the app's own. */
  components?: MdxComponentMap
}

export function Mdx({ content: Content, components }: IMdxProps) {
  return (
    <div className="mdx">
      <Content components={components ? { ...mdxComponents, ...components } : mdxComponents} />
    </div>
  )
}
