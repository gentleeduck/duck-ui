'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDirection } from '@gentleduck/primitives/direction'
import { Slot } from '@gentleduck/primitives/slot'
import React from 'react'
import { toDirection } from '../direction/direction.libs'

const AspectRatio = React.forwardRef<
  React.ComponentRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot> & {
    /** Width over height: a number such as `16 / 9`, or a CSS ratio such as `'16 / 9'`. Square by default. */
    ratio?: number | string
  }
>(({ style, className, ratio = 1, dir, ...props }, ref) => {
  const direction = useDirection(toDirection(dir))
  return (
    <Slot
      className={cn('relative h-auto w-full overflow-hidden object-cover', className)}
      dir={direction}
      ref={ref}
      style={{
        aspectRatio: ratio,
        ...style,
      }}
      {...props}
      data-slot="aspect-ratio"
    />
  )
})
AspectRatio.displayName = 'AspectRatio'

export { AspectRatio }
