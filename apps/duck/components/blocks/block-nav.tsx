import { revealFocused } from '@gentleduck/docs'
import { ScrollArea } from '@gentleduck/registry-ui/scroll-area'
import { Link } from '~/components/link'
import { usePathname } from '~/lib/navigation'

export function BlocksNav() {
  const pathname = usePathname()

  return (
    <div className="relative overflow-hidden">
      <ScrollArea className="max-w-none" onFocus={revealFocused}>
        <div className="flex items-center">
          <BlocksNavLink category={{ hidden: false, name: 'Featured', slug: '' }} isActive={pathname === '/blocks'} />
          {registryCategories.map((category) => (
            <BlocksNavLink category={category} isActive={pathname === `/blocks/${category.slug}`} key={category.slug} />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

function BlocksNavLink({ category, isActive }: { category: (typeof registryCategories)[number]; isActive: boolean }) {
  if (category.hidden) {
    return null
  }

  return (
    <Link
      className="flex h-7 items-center justify-center rounded-md px-4 text-center font-medium text-base text-muted-foreground transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[active=true]:text-primary"
      data-active={isActive}
      href={`/blocks/${category.slug}`}
      key={category.slug}>
      {category.name}
    </Link>
  )
}
const registryCategories = [
  {
    hidden: false,
    name: 'Sidebar',
    slug: 'sidebar',
  },
  {
    hidden: true,
    name: 'Dashboard',
    slug: 'dashboard',
  },
  {
    hidden: false,
    name: 'Authentication',
    slug: 'authentications',
  },
  {
    hidden: false,
    name: 'Dashboards',
    slug: 'dashboard',
  },
  {
    hidden: true,
    name: 'Calendar',
    slug: 'calendar',
  },
]
