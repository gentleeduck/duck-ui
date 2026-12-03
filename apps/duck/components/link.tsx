import { Link as RouterLink } from '@tanstack/react-router'
import type * as React from 'react'

export interface ILinkProps extends React.ComponentProps<'a'> {
  href: string
}

// A file the build writes, such as `/duck-ui/components/button.md`, is not a route the router can match.
const OUTSIDE_ROUTER = /^([a-z][a-z\d+.-]*:|\/\/|#)|\.(md|txt|xml|json)$/i

/** A link by `href`, which navigates through the router for a page of this site and is a plain anchor otherwise. */
export function Link({ href, ...props }: ILinkProps) {
  if (OUTSIDE_ROUTER.test(href) || props.target === '_blank') return <a href={href} {...props} />
  const url = new URL(href, 'https://gentleduck.org')
  return (
    <RouterLink
      {...props}
      hash={url.hash.slice(1) || undefined}
      search={Object.fromEntries(url.searchParams)}
      to={url.pathname}
    />
  )
}
