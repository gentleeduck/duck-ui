'use client'

import { cn } from '@gentleduck/libs/cn'
import { Slot } from '@gentleduck/primitives/slot'
import type { Variants } from '@gentleduck/variants'
import * as React from 'react'
import { badgeVariants } from './badge.constants'

const Badge = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'> & Variants.VariantProps<typeof badgeVariants> & { asChild?: boolean }
>(({ className, variant = 'default', size = 'default', asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'span'

  return <Comp ref={ref} className={cn(badgeVariants({ size, variant }), className)} data-slot="badge" {...props} />
})
Badge.displayName = 'Badge'

export { Badge }
