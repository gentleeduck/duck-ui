import { createRouter } from '@tanstack/react-router'
import { NotFound } from '~/components/not-found'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    defaultNotFoundComponent: NotFound,
    defaultPreload: 'intent',
    routeTree,
    scrollRestoration: true,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
