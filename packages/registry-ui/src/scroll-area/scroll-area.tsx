'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDirection } from '@gentleduck/primitives/direction'
import * as React from 'react'
import { toDirection } from '../direction/direction.libs'

interface IScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  viewportClassName?: string
  /** Lets the keyboard focus the viewport to scroll it. Off where the items take focus some other way. */
  focusable?: boolean
  viewportRef?: React.Ref<HTMLDivElement>
}

const ScrollArea = React.forwardRef<HTMLDivElement, IScrollAreaProps>(
  ({ children, className, viewportClassName, viewportRef, style, dir, focusable = true, ...props }, ref) => {
    const direction = useDirection(toDirection(dir))
    return (
      <div
        className={cn('relative overflow-hidden', className)}
        dir={direction}
        style={style}
        ref={ref}
        {...props}
        data-slot="scroll-area">
        <div
          ref={viewportRef}
          className={cn(
            'size-full scroll-p-1 overflow-auto outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            viewportClassName,
          )}
          tabIndex={focusable ? 0 : undefined}>
          {children}
        </div>
      </div>
    )
  },
)
ScrollArea.displayName = 'ScrollArea'

export type { IScrollAreaProps }
export { ScrollArea }
