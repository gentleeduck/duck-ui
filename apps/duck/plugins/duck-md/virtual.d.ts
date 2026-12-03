declare module 'virtual:duck-md/docs' {
  export const docs: import('./content').IDoc[]
}

declare module 'virtual:duck-md/packages' {
  export const packages: Record<string, () => Promise<{ docs: import('./content').IDoc[] }>>
}

declare module 'virtual:duck-md/search' {
  export const searchEntries: import('./index').ISearchEntry[]
}

declare module '*.mdx' {
  import type { TocItem } from '@gentleduck/md'
  import type * as React from 'react'

  export const toc: TocItem[]
  export const previews: Record<string, React.LazyExoticComponent<React.ComponentType>>
  /** Starts downloading every example the page shows, which `previews` would only ask for as each one renders. */
  export const preload: () => void
  const MDXContent: React.ComponentType<{ components?: Record<string, React.ElementType> }>
  export default MDXContent
}
