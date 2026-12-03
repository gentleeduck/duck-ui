import type * as React from 'react'

export type Settled<T> = React.ReactPromise<T>

/**
 * Caches each lazily loaded module as a promise carrying React's `status` and `value` once it settles, so
 * `use()` reads it without suspending. A route's loader awaits it before the route renders, on the server and
 * on every navigation; only a hydrating page waits for the chunk, and keeps the server's HTML while it does.
 */
export function settledCache<T>(load: (key: string) => Promise<T> | undefined) {
  const cache = new Map<string, Settled<T>>()
  return (key: string) => {
    const cached = cache.get(key)
    if (cached) return cached
    const loading = load(key)
    if (!loading) return undefined
    loading.then((value) => Object.assign(loading, { status: 'fulfilled', value }))
    cache.set(key, loading)
    return loading
  }
}
