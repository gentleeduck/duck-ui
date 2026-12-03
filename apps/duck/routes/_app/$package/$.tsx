import {
  DashboardTableOfContents,
  DocsCopyPage,
  DocsPagerBottom,
  DocsPagerTop,
  DocsPathBreadcrumb,
  DocsSidebarNav,
  Mdx,
  RegistryIndexProvider,
} from '@gentleduck/docs/client'
import { cn } from '@gentleduck/libs/cn'
import { badgeVariants } from '@gentleduck/registry-ui/badge'
import { Button } from '@gentleduck/registry-ui/button'
import { Separator } from '@gentleduck/registry-ui/separator'
import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { ArrowDownIcon, ArrowUpIcon, ExternalLinkIcon, SquareArrowOutUpRight } from 'lucide-react'
import * as React from 'react'
import { PackageStatusBadge } from '~/components/package-status-badge'
import { breadcrumbs, pageHead } from '~/config/metadata'
import { getPackageLifecycleStatusFromHref } from '~/config/package-status'
import { siteConfig } from '~/config/site'
import { fetchMarkdown, type IDoc, packageDocs, packageSidebar, packageTitle, pageModule } from '~/lib/docs'
import { absoluteUrl } from '~/lib/utils'

export const Route = createFileRoute('/_app/$package/$')({
  loader: async ({ params }) => {
    // A page's source URL, which Netlify's redirects cannot match by suffix.
    if (params._splat?.endsWith('.mdx'))
      throw redirect({ href: `/${params.package}/${params._splat.replace(/\.mdx$/, '.md')}`, statusCode: 301 })
    const permalink = params._splat ? `${params.package}/${params._splat}` : params.package
    const doc = (await packageDocs(params.package)).find((entry) => entry.permalink === permalink)
    if (!doc) throw notFound()
    const [sidebar, page] = await Promise.all([packageSidebar(params.package), pageModule(doc.file)])
    return { doc, sidebar, toc: page.toc }
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const { doc } = loaderData
    const section = params.package === 'www' ? 'Docs' : packageTitle(params.package)
    const head = pageHead({
      description: doc.description,
      path: `/${doc.permalink}`,
      section,
      title: doc.title,
      type: 'article',
    })
    const trail = [
      { name: siteConfig.name, path: '/' },
      // The docs' own landing only redirects to their introduction.
      ...(params.package === 'www' ? [] : [{ name: section, path: `/${params.package}` }]),
      { name: doc.title, path: `/${doc.permalink}` },
    ]
    return { ...head, scripts: [breadcrumbs(trail)] }
  },
  component: DocPage,
})

function DocPage() {
  const { doc, sidebar, toc } = Route.useLoaderData()
  const status = getPackageLifecycleStatusFromHref(`/${doc.package}`)

  return (
    <div className="container flex-1 items-start md:grid md:grid-cols-[270px_minmax(0,1fr)] md:gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
      <aside
        aria-label="Documentation sidebar"
        className="hidden shrink-0 border-grid border-r md:sticky md:top-16 md:block md:h-[calc(100vh-4rem)]">
        <nav
          aria-label={`${packageTitle(doc.package)} sections`}
          className="h-full overflow-y-auto overflow-x-hidden pt-11 pb-8">
          <DocsSidebarNav config={sidebar} />
        </nav>
      </aside>
      <div className="relative py-6 pr-4 lg:gap-10 lg:py-8 xl:grid xl:grid-cols-[1fr_300px]" id="top">
        <article className="relative mx-auto mt-20 w-full min-w-0 max-w-2xl lg:mt-18">
          <header className="space-y-4">
            <div className="flex h-9 items-center gap-4">
              <div className="min-w-0 flex-1">
                <DocsPathBreadcrumb basePath="" config={sidebar} segments={doc.permalink.split('/')} />
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <DocsCopyPage page={() => fetchMarkdown(doc.permalink)} url={absoluteUrl(`/${doc.permalink}`)} />
                <DocsPagerTop config={sidebar} doc={{ slug: doc.permalink, title: doc.title }} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className={cn('scroll-m-20 font-semibold text-2xl tracking-tight sm:text-3xl')}>{doc.title}</h1>
                {status && <PackageStatusBadge status={status} />}
              </div>
              {doc.description && <p className="text-base text-muted-foreground">{doc.description}</p>}
            </div>
            {doc.links && <ExternalLinks links={doc.links} />}
          </header>
          <section className="pt-8 pb-12">
            <React.Suspense fallback={null}>
              <PageContent file={doc.file} />
            </React.Suspense>
          </section>
          <footer>
            <DocsPagerBottom config={sidebar} doc={{ slug: doc.permalink, title: doc.title }} />
            <div aria-hidden="true" id="bottom" />
          </footer>
        </article>
        {toc.length > 0 && (
          <aside aria-label="On this page" className="hidden text-sm xl:block">
            <div className="sticky top-16 -mt-10 flex h-[calc(100vh-3.5rem)] flex-col py-12">
              <DashboardTableOfContents toc={toc} />
              <Separator className="my-4 shrink-0" />
              <nav aria-label="Page actions" className="flex shrink-0 flex-col gap-1">
                <Button
                  asChild
                  className="justify-start font-normal text-muted-foreground hover:text-foreground"
                  size="sm"
                  variant="link">
                  <a
                    href={`${siteConfig.links.github}/blob/master/apps/duck/${doc.file}`}
                    rel="noreferrer"
                    target="_blank">
                    <SquareArrowOutUpRight aria-hidden="true" className="size-3.5" />
                    Edit this page on GitHub
                  </a>
                </Button>
                <Button
                  asChild
                  className="justify-start font-normal text-muted-foreground hover:text-foreground"
                  size="sm"
                  variant="link">
                  <a href="#top">
                    <ArrowUpIcon aria-hidden="true" className="size-3.5" />
                    Scroll to top
                  </a>
                </Button>
                <Button
                  asChild
                  className="justify-start font-normal text-muted-foreground hover:text-foreground"
                  size="sm"
                  variant="link">
                  <a href="#bottom">
                    <ArrowDownIcon aria-hidden="true" className="size-3.5" />
                    Scroll to bottom
                  </a>
                </Button>
              </nav>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

function PageContent({ file }: { file: string }) {
  const page = React.use(pageModule(file))
  const previews = React.useMemo(
    () => Object.fromEntries(Object.entries(page.previews).map(([name, component]) => [name, { component }])),
    [page],
  )
  return (
    <RegistryIndexProvider value={previews}>
      <Mdx content={page.default} />
    </RegistryIndexProvider>
  )
}

function ExternalLinks({ links }: { links: NonNullable<IDoc['links']> }) {
  return (
    <nav aria-label="External references" className="flex items-center space-x-2 pt-4">
      {links.doc && (
        <a
          className={cn(badgeVariants({ variant: 'secondary' }), 'gap-1')}
          href={links.doc}
          rel="noreferrer"
          target="_blank">
          Docs
          <ExternalLinkIcon aria-hidden="true" className="h-3 w-3" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {links.api && (
        <a
          className={cn(badgeVariants({ variant: 'secondary' }), 'gap-1')}
          href={links.api}
          rel="noreferrer"
          target="_blank">
          API Reference
          <ExternalLinkIcon aria-hidden="true" className="h-3 w-3" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </nav>
  )
}
