import { Button } from '@gentleduck/registry-ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { Announcement } from '~/components/announcement'
import { ColorPalette } from '~/components/colors/color-palette'
import { PageActions, PageHeader, PageHeaderDescription, PageHeaderHeading } from '~/components/layouts/page-header'
import { Link } from '~/components/link'
import { ThemeWrapper } from '~/components/themes/theme-wrapper'
import { pageHead } from '~/config/metadata'
import { getColors } from '~/lib/colors'

const title = 'Every Tailwind Color at a Glance'
const description =
  'Browse the full Tailwind color palette in HEX, RGB, HSL, and CSS variables. Copy what you need in one click.'

export const Route = createFileRoute('/_app/colors')({
  component: ColorsLayout,
  head: () => pageHead({ description, path: '/colors', title }),
})

function ColorsLayout() {
  return (
    <div className="relative">
      <PageHeader className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 z-0 h-16 w-16 rounded-full bg-gray-400/20 blur-2xl md:h-72 md:w-72"></div>
        <div
          aria-hidden="true"
          className="absolute bottom-16 left-0 z-0 h-36 w-36 rounded-full bg-orange-400/20 blur-3xl"></div>
        <Announcement />
        <PageHeaderHeading>{title}</PageHeaderHeading>
        <PageHeaderDescription>{description}</PageHeaderDescription>
        <PageActions>
          <Button asChild size="sm">
            <a href="#colors">Browse Colors</a>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href="/duck-ui/theming">Documentation</Link>
          </Button>
        </PageActions>
      </PageHeader>
      <div className="container-wrapper">
        <div className="container py-6">
          <section className="scroll-mt-20" id="colors">
            <ThemeWrapper>
              <ColorsPage />
            </ThemeWrapper>
          </section>
        </div>
      </div>
    </div>
  )
}

function ColorsPage() {
  const colors = getColors()

  return (
    <div className="grid gap-8 lg:gap-16 xl:gap-20">
      {colors.map((colorPalette) => (
        <ColorPalette colorPalette={colorPalette} key={colorPalette.name} />
      ))}
    </div>
  )
}
