import type { IDocsConfig, IDocsSiteConfig } from '@gentleduck/docs'
import { DocsProvider } from '@gentleduck/docs/client'
import type * as React from 'react'
import { Link } from '~/components/link'
import { usePathname } from '~/lib/navigation'

export function DocsAppProvider({
  children,
  docsConfig,
  siteConfig,
}: {
  children: React.ReactNode
  docsConfig: IDocsConfig
  siteConfig: IDocsSiteConfig
}) {
  const pathname = usePathname()
  return (
    <DocsProvider docsConfig={docsConfig} linkComponent={Link} pathname={pathname} siteConfig={siteConfig}>
      {children}
    </DocsProvider>
  )
}
