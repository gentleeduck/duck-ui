import { cn } from '@gentleduck/libs/cn'
import { Skeleton } from '@gentleduck/registry-ui/skeleton'
import type * as React from 'react'

/** The docs' one loading state: a soft pulse filling the box that is loading, named for screen readers. */
export function LoadingSkeleton({
  className,
  label = 'Loading',
  style,
}: {
  className?: string
  label?: string
  style?: React.CSSProperties
}) {
  return (
    <output aria-live="polite" className={cn('block', className)} style={style}>
      <Skeleton className="size-full rounded-[inherit] bg-muted/50" />
      <span className="sr-only">{label}</span>
    </output>
  )
}
