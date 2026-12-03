import { absoluteUrl } from '~/lib/utils'
import { siteConfig } from './site'

export interface IPageHead {
  title?: string
  description?: string
  /** The page's URL path, such as `/duck-ui/components/button`. */
  path: string
  /** The package a page documents, as `Duck UI`, which tells apart the pages every package has, as `Changelog`. */
  section?: string
  type?: 'article' | 'website'
  /** Kept out of search results, as an example on a page of its own is. */
  noindex?: boolean
}

const X_HANDLE = `@${new URL(siteConfig.links.twitter).pathname.slice(1)}`

const ogImage = (title: string, description: string, section?: string) =>
  absoluteUrl(`/og?${new URLSearchParams({ description, title, ...(section && { section }) })}`)

/** The tags every page carries, from the root route. */
export function siteHead() {
  return {
    links: [
      { href: '/apple-touch-icon.png', rel: 'apple-touch-icon' },
      { href: '/favicon.ico', rel: 'icon' },
      { href: '/favicon-96x96.png', rel: 'shortcut icon' },
      { href: '/site.webmanifest', rel: 'manifest' },
    ],
    meta: [
      { charSet: 'utf-8' },
      { content: 'width=device-width, initial-scale=1', name: 'viewport' },
      { content: 'wildduck2', name: 'author' },
      { content: 'wildduck2', name: 'creator' },
    ],
  }
}

/** A page's own title, description, canonical URL and share image. */
export function pageHead({
  title,
  description = siteConfig.description,
  path,
  section,
  type = 'website',
  noindex = false,
}: IPageHead) {
  const url = absoluteUrl(path)
  const name = title ? [title, section].filter(Boolean).join(' - ') : siteConfig.name
  const image = ogImage(title ?? siteConfig.name, title ? description : siteConfig.title, section)
  return {
    links: [{ href: url, rel: 'canonical' }],
    meta: [
      { title: title ? `${name} - ${siteConfig.name}` : siteConfig.name },
      ...(noindex ? [{ content: 'noindex', name: 'robots' }] : []),
      { content: description, name: 'description' },
      { content: name, property: 'og:title' },
      { content: description, property: 'og:description' },
      { content: type, property: 'og:type' },
      { content: url, property: 'og:url' },
      { content: siteConfig.name, property: 'og:site_name' },
      { content: 'en_US', property: 'og:locale' },
      { content: image, property: 'og:image' },
      { content: '1400', property: 'og:image:width' },
      { content: '628', property: 'og:image:height' },
      { content: name, property: 'og:image:alt' },
      { content: 'summary_large_image', name: 'twitter:card' },
      { content: X_HANDLE, name: 'twitter:site' },
      { content: X_HANDLE, name: 'twitter:creator' },
      { content: name, name: 'twitter:title' },
      { content: description, name: 'twitter:description' },
      { content: image, name: 'twitter:image' },
    ],
  }
}

/** A page's place in the site, which search results show in place of its URL. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  const list = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      item: absoluteUrl(crumb.path),
      name: crumb.name,
      position: index + 1,
    })),
  }
  return { children: JSON.stringify(list), type: 'application/ld+json' }
}
