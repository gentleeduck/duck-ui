import { useLocation, useRouter as useRouterInstance } from '@tanstack/react-router'
import * as React from 'react'

export function usePathname() {
  return useLocation({ select: (location) => location.pathname })
}

/** `push` and `replace` take a whole href, hash and query included. */
export function useRouter() {
  const router = useRouterInstance()
  return React.useMemo(
    () => ({
      back: () => router.history.back(),
      push: (href: string) => router.navigate({ href }),
      replace: (href: string) => router.navigate({ href, replace: true }),
    }),
    [router],
  )
}
