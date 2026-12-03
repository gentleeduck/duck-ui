import { Button } from '@gentleduck/registry-ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { Announcement } from '~/components/announcement'
import { FeaturesSection } from '~/components/layouts/features-section'
import { OpenSourceSection } from '~/components/layouts/open-source-section'
import { PageActions, PageHeader, PageHeaderDescription, PageHeaderHeading } from '~/components/layouts/page-header'
import { Link } from '~/components/link'
import { pageHead } from '~/config/metadata'

const title = 'The Open-Source Stack for Teams That Ship'
const description =
  'From headless UI and state atoms to auth, uploads, keyboard bindings, and structured logging — gentleduck covers every layer. Type-safe, composable, framework-agnostic.'

export const Route = createFileRoute('/_app/')({
  component: Page,
  head: () => pageHead({ description, path: '/', title }),
})

function Page() {
  return (
    <div className="overflow-hidden">
      <PageHeader className="relative mt-24 flex w-full flex-col justify-start justify-self-center text-center">
        <Announcement />
        <PageHeaderHeading>{title}</PageHeaderHeading>
        <PageHeaderDescription>{description}</PageHeaderDescription>
        <PageActions className="mx-auto w-full justify-center">
          <Button asChild>
            <Link href="/www/installation">Get Started</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/www/packages">Explore Packages</Link>
          </Button>
        </PageActions>
      </PageHeader>
      <FeaturesSection />
      <OpenSourceSection />
    </div>
  )
}
