'use client'

import { cn } from '@gentleduck/libs/cn'
import * as ProgressPrimitive from '@gentleduck/primitives/progress'
import * as React from 'react'
import { getProgressPercent } from './progress.libs'

const Progress = React.forwardRef<
  React.ComponentRef<typeof ProgressPrimitive.Root>,
  Omit<React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>, 'asChild'>
>(({ className, value, min, max, ...props }, ref) => {
  const percent = getProgressPercent(value, max, min)
  return (
    <ProgressPrimitive.Root
      className={cn(
        'relative h-1.5 w-full overflow-hidden rounded-full bg-muted forced-colors:border forced-colors:border-[CanvasText]',
        className,
      )}
      max={max}
      min={min}
      ref={ref}
      value={value}
      {...props}>
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full bg-primary transition-[width] duration-200 ease-(--gentleduck-motion-ease) forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none',
          percent === null && 'animate-pulse motion-reduce:animate-none motion-reduce:opacity-50',
        )}
        style={{ width: `${percent ?? 100}%` }}
      />
    </ProgressPrimitive.Root>
  )
})
Progress.displayName = 'Progress'

export { Progress }
