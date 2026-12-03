'use client'

import { type IDocsConfig, useDocsConfig, useDocsLink } from '@duck-docs/context'
import type { INavItem, INavItemWithChildren } from '@duck-docs/types/nav'
import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@gentleduck/registry-ui/button-group'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'

interface IDocsPagerProps {
  doc: {
    slug?: string
    title: string
  }
  /** Override the global docsConfig with a package-specific sidebar (used by per-package slug pages). */
  config?: IDocsConfig
}

function usePager(doc: IDocsPagerProps['doc'], config: IDocsConfig | undefined) {
  const fallbackConfig = useDocsConfig()
  const resolvedConfig = config ?? fallbackConfig
  const pager = React.useMemo(() => getPagerForDoc(doc, resolvedConfig), [doc, resolvedConfig])
  return pager?.prev?.href || pager?.next?.href ? pager : null
}

export function DocsPagerBottom({ doc, config }: IDocsPagerProps) {
  const pager = usePager(doc, config)
  const Link = useDocsLink()
  if (!pager) return null

  return (
    <div className="flex flex-row flex-wrap items-center justify-between gap-2">
      {pager.prev?.href && (
        <Button asChild variant="outline">
          <Link href={pager.prev.href}>
            <ChevronLeft aria-hidden="true" />
            {pager.prev.title}
          </Link>
        </Button>
      )}
      {pager.next?.href && (
        <Button asChild className="ms-auto" variant="outline">
          <Link href={pager.next.href}>
            {pager.next.title}
            <ChevronRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </div>
  )
}

export function DocsPagerTop({ doc, config }: IDocsPagerProps) {
  const pager = usePager(doc, config)
  const Link = useDocsLink()
  if (!pager) return null

  return (
    <ButtonGroup>
      {pager.prev?.href && (
        <Button
          aria-label={`Previous: ${pager.prev.title}`}
          asChild
          className="shadow-none"
          size="icon-sm"
          variant="secondary">
          <Link href={pager.prev.href}>
            <ArrowLeft aria-hidden="true" />
          </Link>
        </Button>
      )}
      {pager.prev?.href && pager.next?.href && <ButtonGroupSeparator />}
      {pager.next?.href && (
        <Button
          aria-label={`Next: ${pager.next.title}`}
          asChild
          className="shadow-none"
          size="icon-sm"
          variant="secondary">
          <Link href={pager.next.href}>
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </ButtonGroup>
  )
}

/** Every page the nav links to, so a path can tell a page from a folder. */
/** Each nav page's title, by its href without a trailing `/index`. */
export function navPageTitles(docsConfig: IDocsConfig) {
  return new Map(navLinks(docsConfig).map((link) => [link.href?.replace(/\/index$/, ''), link.title]))
}

function navLinks(docsConfig: IDocsConfig) {
  return flatten([...(docsConfig.sidebarNav ?? []), ...(docsConfig.chartsNav ?? [])])
}

export function getPagerForDoc(doc: IDocsPagerProps['doc'], docsConfig: IDocsConfig) {
  const flattenedLinks = [null, ...navLinks(docsConfig), null]

  // Normalize slug: ensure leading /, strip a leading /docs/, strip trailing /index
  const normalizedSlug = `/${doc.slug ?? ''}`
    .replace(/\/+/g, '/')
    .replace(/^\/docs\//, '/')
    .replace(/\/index$/, '')

  const activeIndex = flattenedLinks.findIndex((link) => {
    if (!link?.href) return false
    return link.href.replace(/\/index$/, '') === normalizedSlug
  })

  const prev = activeIndex > 0 ? flattenedLinks[activeIndex - 1] : null
  const next = activeIndex < flattenedLinks.length - 1 ? flattenedLinks[activeIndex + 1] : null
  return {
    next,
    prev,
  }
}

function flatten(links: INavItemWithChildren[]): INavItem[] {
  return links
    .reduce<INavItem[]>((flat, link) => {
      if (link.items?.length) {
        // Include the parent itself if it has an href (it's a real page), then flatten children
        return flat.concat(link.href ? [link] : [], flatten(link.items))
      }
      return flat.concat(link)
    }, [])
    .filter((link) => !link?.disabled)
}
