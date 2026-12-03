import { RegistryIndexProvider } from '@gentleduck/docs/client'
import { Button } from '@gentleduck/registry-ui/button'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Index } from '~/__ui_registry__'
import { Announcement } from '~/components/announcement'
import { BlocksNav } from '~/components/blocks/block-nav'
import { PageActions, PageHeader, PageHeaderDescription, PageHeaderHeading } from '~/components/layouts/page-header'
import { Link } from '~/components/link'
import { pageHead } from '~/config/metadata'

const title = 'Building Blocks for Modern Apps'
const description =
  'Pre-built, composable UI blocks you can drop into any React project. Ship complete features in minutes.'

export const Route = createFileRoute('/_app/blocks')({
  component: BlocksLayout,
  head: () => {
    const head = pageHead({ description, path: '/blocks', title })
    // Unlisted: reachable by its URL, kept out of the nav, the sitemap and search results.
    return { ...head, meta: [...head.meta, { content: 'noindex', name: 'robots' }] }
  },
})

function BlocksLayout() {
  return (
    <div className="relative">
      <PageHeader className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 z-0 h-16 w-16 rounded-full bg-rose-400/20 blur-2xl md:h-72 md:w-72"></div>
        <div
          aria-hidden="true"
          className="absolute bottom-16 left-0 z-0 h-36 w-36 rounded-full bg-red-400/20 blur-3xl"></div>
        <Announcement />
        <PageHeaderHeading>{title}</PageHeaderHeading>
        <PageHeaderDescription>{description}</PageHeaderDescription>
        <PageActions>
          <Button asChild size="sm">
            <a href="#blocks">Browse Blocks</a>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href="/blocks">Add a block</Link>
          </Button>
        </PageActions>
      </PageHeader>
      <div className={'container-wrapper scroll-mt-24'} id="charts">
        <div className="container flex items-center justify-between gap-4 py-4">
          <BlocksNav />
          <Button asChild className="mr-7 hidden shadow-none lg:flex" size="sm" variant="secondary">
            <Link href="/blocks">Browse all blocks</Link>
          </Button>
        </div>
      </div>
      <div className="container-wrapper section-soft flex-1 md:py-12">
        <div className="container">
          <RegistryIndexProvider value={Index}>
            <Outlet />
          </RegistryIndexProvider>
        </div>
      </div>
    </div>
  )
}
