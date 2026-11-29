'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDirection } from '@gentleduck/primitives/direction'
import * as React from 'react'
import { toDirection } from '../direction/direction.libs'

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, dir, ...props }, ref) => {
    const direction = useDirection(toDirection(dir))
    return (
      <textarea
        className={cn(
          'field-sizing-content flex max-h-64 min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-hidden transition-[color,background-color,border-color,box-shadow] duration-200 ease-(--gentleduck-motion-ease) placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:disabled:bg-input/80',
          'aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
          'data-warning:border-warning data-warning:ring-warning dark:data-warning:border-warning/50',
          className,
        )}
        data-slot="textarea"
        dir={dir === 'auto' ? dir : direction}
        ref={ref}
        {...props}
      />
    )
  },
)
Textarea.displayName = 'Textarea'

export { Textarea }
