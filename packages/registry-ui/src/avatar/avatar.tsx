'use client'

import { cn } from '@gentleduck/libs/cn'
import * as AvatarPrimitive from '@gentleduck/primitives/avatar'
import * as React from 'react'
import { initialsOf, overflowLabel } from './avatar.libs'
import type { IAvatarGroupProps } from './avatar.types'

const Avatar = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex size-8 shrink-0 select-none overflow-hidden rounded-full bg-muted after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten',
      className,
    )}
    {...props}
  />
))
Avatar.displayName = AvatarPrimitive.Root.displayName

const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image ref={ref} className={cn('aspect-square size-full object-cover', className)} {...props} />
))
AvatarImage.displayName = AvatarPrimitive.Image.displayName

const AvatarFallback = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn('flex size-full items-center justify-center bg-muted text-muted-foreground text-sm', className)}
    {...props}
  />
))
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName

const AvatarGroup = React.forwardRef<HTMLDivElement, IAvatarGroupProps>(
  ({ imgs, maxVisible = 3, getOverflowLabel = overflowLabel, className, ...props }, ref) => {
    const visibleImgs = imgs.slice(0, maxVisible)
    const overflowCount = imgs.length > maxVisible ? imgs.length - maxVisible : 0

    return (
      <div className={cn('flex items-center -space-x-2', className)} ref={ref} {...props}>
        {visibleImgs.map((img, i) => (
          <Avatar className="ring-2 ring-background" key={img.id ?? img.src ?? img.alt ?? i}>
            <AvatarImage alt={img.alt} src={img.src} />
            {/* Named by the alt, so a screen reader hears the same name before and after the photo loads. */}
            <AvatarFallback aria-label={img.alt || undefined} role={img.alt ? 'img' : undefined}>
              {initialsOf(img)}
            </AvatarFallback>
          </Avatar>
        ))}

        {overflowCount > 0 && (
          <div
            aria-label={getOverflowLabel(overflowCount)}
            className="relative z-10 flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground text-sm ring-2 ring-background"
            dir="ltr"
            role="img">
            +{overflowCount}
          </div>
        )}
      </div>
    )
  },
)
AvatarGroup.displayName = 'AvatarGroup'

export { Avatar, AvatarFallback, AvatarGroup, AvatarImage }
