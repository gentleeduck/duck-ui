'use client'

import { type IDocsConfig, useDocsConfig, useDocsLink } from '@duck-docs/context'
import { useMediaQuery } from '@gentleduck/hooks/use-media-query'
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@gentleduck/registry-ui/breadcrumb'
import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@gentleduck/registry-ui/dropdown-menu'
import * as React from 'react'
import { navPageTitles } from './docs-pager'

const ACRONYMS: Record<string, string> = {
  api: 'API',
  cli: 'CLI',
  iam: 'IAM',
  json: 'JSON',
  mdx: 'MDX',
  otp: 'OTP',
  ui: 'UI',
}

// For a folder with no page of its own to take a title from.
function toTitleCase(segment: string) {
  return segment
    .replace(/[-_]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => ACRONYMS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** `config` is the nav whose pages the middle of the path may link to; a folder with no page is plain text. */
export function DocsPathBreadcrumb({
  segments,
  basePath = '/docs',
  config,
}: {
  segments: string[]
  basePath?: string
  config?: IDocsConfig
}) {
  const Link = useDocsLink()
  const fallbackConfig = useDocsConfig()
  const pages = React.useMemo(() => navPageTitles(config ?? fallbackConfig), [config, fallbackConfig])
  const [open, setOpen] = React.useState(false)
  const [collapsed, setCollapsed] = React.useState(false)
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const navRef = React.useRef<HTMLElement>(null)
  const fullRef = React.useRef<HTMLOListElement>(null)
  const path = segments.join('/')

  // The middle folds into a menu only once the whole path no longer fits beside the page actions.
  React.useLayoutEffect(() => {
    const nav = navRef.current
    const full = fullRef.current
    if (!nav || !full || !path) return
    const fit = () => setCollapsed(full.offsetWidth > nav.clientWidth)
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [path])

  if (!segments.length) return null

  const items = segments.map((segment, index) => {
    const href = `${basePath}/${segments.slice(0, index + 1).join('/')}`
    return {
      href,
      isLast: index === segments.length - 1,
      label: pages.get(href) ?? toTitleCase(segment),
    }
  })

  const first = items[0]
  const last = items.length > 1 ? items[items.length - 1] : null
  const middle = (items.length > 2 ? items.slice(1, -1) : []).map((item) => ({ ...item, isPage: pages.has(item.href) }))

  return (
    <Breadcrumb className="relative min-w-0" ref={navRef}>
      {/* Only the measured copy is clipped: clipping the nav would cut the focus ring off the first link. */}
      <div aria-hidden className="invisible absolute inset-0 overflow-hidden">
        <BreadcrumbList className="w-max flex-nowrap" ref={fullRef}>
          {items.map((item, index) => (
            <React.Fragment key={item.href}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem className={item.isLast ? 'font-medium' : undefined}>{item.label}</BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </div>

      <BreadcrumbList className="flex-nowrap [&_a]:inline-flex [&_a]:min-h-6 [&_a]:items-center">
        {first && (
          <BreadcrumbItem className={first.isLast ? 'min-w-0' : 'shrink-0'}>
            {first.isLast ? (
              <BreadcrumbPage className="truncate font-medium">{first.label}</BreadcrumbPage>
            ) : (
              <BreadcrumbLink asChild>
                <Link href={first.href}>{first.label}</Link>
              </BreadcrumbLink>
            )}
          </BreadcrumbItem>
        )}

        {middle.length > 0 && collapsed && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="shrink-0">
              {isDesktop ? (
                <DropdownMenu onOpenChange={setOpen} open={open}>
                  <DropdownMenuTrigger aria-label="Show more" className="flex items-center gap-1">
                    <BreadcrumbEllipsis className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="bottom" align="start">
                    {middle.map((item) =>
                      item.isPage ? (
                        <DropdownMenuItem asChild key={item.href}>
                          <Link href={item.href}>{item.label}</Link>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem disabled key={item.href}>
                          {item.label}
                        </DropdownMenuItem>
                      ),
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Drawer onOpenChange={setOpen} open={open}>
                  <DrawerTrigger aria-label="Show more">
                    <BreadcrumbEllipsis className="size-4" />
                  </DrawerTrigger>
                  <DrawerContent>
                    <DrawerHeader className="text-left">
                      <DrawerTitle>Navigate to</DrawerTitle>
                      <DrawerDescription>Select a page to navigate to.</DrawerDescription>
                    </DrawerHeader>
                    <div className="grid gap-1 px-4">
                      {middle.map((item) =>
                        item.isPage ? (
                          <Link className="py-1 text-sm" href={item.href} key={item.href}>
                            {item.label}
                          </Link>
                        ) : (
                          <span className="py-1 text-muted-foreground text-sm" key={item.href}>
                            {item.label}
                          </span>
                        ),
                      )}
                    </div>
                    <DrawerFooter className="pt-4">
                      <DrawerClose asChild>
                        <Button variant="outline">Close</Button>
                      </DrawerClose>
                    </DrawerFooter>
                  </DrawerContent>
                </Drawer>
              )}
            </BreadcrumbItem>
          </>
        )}

        {!collapsed &&
          middle.map((item) => (
            <React.Fragment key={item.href}>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="shrink-0">
                {item.isPage ? (
                  <BreadcrumbLink asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  item.label
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}

        {last && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate font-medium">{last.label}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
