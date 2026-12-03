'use client'

import * as React from 'react'
import type {
  DocsLinkComponent,
  IDocsConfig,
  IDocsContextValue,
  IDocsEntry,
  IDocsLinkProps,
  IDocsSiteConfig,
  RegistryIndex,
} from './context.types'

const DocsContext = React.createContext<IDocsContextValue | null>(null)
const RegistryIndexContext = React.createContext<RegistryIndex | undefined>(undefined)

function Anchor(props: IDocsLinkProps) {
  return <a {...props} />
}

export function DocsProvider({
  children,
  docs,
  docsConfig,
  linkComponent = Anchor,
  pathname = '',
  registryIndex,
  siteConfig,
}: {
  children: React.ReactNode
  docs?: IDocsEntry[]
  docsConfig: IDocsConfig
  linkComponent?: DocsLinkComponent
  /** The current path, from the app's router, which the sidebar and the page actions read. */
  pathname?: string
  registryIndex?: RegistryIndex
  siteConfig: IDocsSiteConfig
}) {
  const value = React.useMemo(
    () => ({
      docs,
      docsConfig,
      Link: linkComponent,
      pathname,
      registryIndex,
      siteConfig,
    }),
    [docs, docsConfig, linkComponent, pathname, registryIndex, siteConfig],
  )

  return <DocsContext.Provider value={value}>{children}</DocsContext.Provider>
}

export function useDocsContext() {
  const context = React.useContext(DocsContext)
  if (!context) {
    throw new Error(
      'DocsProvider is missing. Wrap your app with <DocsProvider> from @gentleduck/docs and pass docsConfig and siteConfig.',
    )
  }
  return context
}

export function useDocsConfig() {
  return useDocsContext().docsConfig
}

export function useSiteConfig() {
  return useDocsContext().siteConfig
}

export function useDocsEntries() {
  return useDocsContext().docs
}

/** The previews one page shows, ahead of the provider's index, so a page loads only its own. */
export function RegistryIndexProvider({ children, value }: { children: React.ReactNode; value: RegistryIndex }) {
  return <RegistryIndexContext.Provider value={value}>{children}</RegistryIndexContext.Provider>
}

export function useRegistryIndex() {
  const own = React.useContext(RegistryIndexContext)
  const shared = useDocsContext().registryIndex
  return own ?? shared
}

export function useDocsLink() {
  return useDocsContext().Link
}

export function useDocsPathname() {
  return useDocsContext().pathname
}
