import { LoadingSkeleton } from '@gentleduck/docs/client'
import * as React from 'react'
import { Index } from '~/__ui_registry__'
import { useMounted } from '~/hooks/use-mounted'

// Rendered in the browser only, so an example may read `window` or the DOM as it first renders.
export function RegistryPreview({ name }: { name: string }) {
  const mounted = useMounted()
  const Component = Index[name]?.component
  if (!Component) return null
  if (!mounted) return <LoadingSkeleton className="fixed inset-0" label="Loading preview" />
  return (
    <React.Suspense fallback={<LoadingSkeleton className="fixed inset-0" label="Loading preview" />}>
      <Component />
    </React.Suspense>
  )
}
