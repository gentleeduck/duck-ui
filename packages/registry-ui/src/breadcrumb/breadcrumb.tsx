'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDirection } from '@gentleduck/primitives/direction'
import { Slot } from '@gentleduck/primitives/slot'
import { ChevronRight, MoreHorizontal } from 'lucide-react'
import * as React from 'react'
import { toDirection } from '../direction/direction.libs'

const Breadcrumb = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'nav'>>(({ dir, ...props }, ref) => {
  const direction = useDirection(toDirection(dir))
  return <nav ref={ref} aria-label="Breadcrumb" {...props} data-slot="breadcrumb" dir={direction} />
})
Breadcrumb.displayName = 'Breadcrumb'

const BreadcrumbList = React.forwardRef<HTMLOListElement, React.ComponentPropsWithoutRef<'ol'>>(
  ({ className, ...props }, ref) => (
    <ol
      className={cn(
        'wrap-break-word flex flex-wrap items-center gap-1.5 text-muted-foreground text-sm sm:gap-2.5',
        className,
      )}
      ref={ref}
      {...props}
      data-slot="breadcrumb-list"
    />
  ),
)
BreadcrumbList.displayName = 'BreadcrumbList'

const BreadcrumbItem = React.forwardRef<HTMLLIElement, React.ComponentPropsWithoutRef<'li'>>(
  ({ className, ...props }, ref) => {
    return (
      <li
        className={cn('inline-flex items-center gap-1.5', className)}
        ref={ref}
        {...props}
        data-slot="breadcrumb-item"
      />
    )
  },
)
BreadcrumbItem.displayName = 'BreadcrumbItem'

const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<'a'> & {
    asChild?: boolean
  }
>(({ asChild, className, ...props }, ref) => {
  const Comp = (asChild ? Slot : 'a') as React.ElementType
  return (
    <Comp
      className={cn(
        'rounded-sm transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      ref={ref}
      {...props}
      data-slot="breadcrumb-link"
    />
  )
})
BreadcrumbLink.displayName = 'BreadcrumbLink'

const BreadcrumbPage = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<'span'>>(
  ({ className, ...props }, ref) => {
    return (
      <span
        className={cn('font-normal text-foreground', className)}
        ref={ref}
        {...props}
        aria-current="page"
        data-slot="breadcrumb-page"
      />
    )
  },
)
BreadcrumbPage.displayName = 'BreadcrumbPage'

const BreadcrumbSeparator = React.forwardRef<HTMLLIElement, React.ComponentPropsWithoutRef<'li'>>(
  ({ children, className, ...props }, ref) => (
    <li
      className={cn('[&>svg:not([class*=size-])]:size-3.5 rtl:[&>svg]:rotate-180', className)}
      ref={ref}
      {...props}
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      role="presentation">
      {children ?? <ChevronRight aria-hidden="true" />}
    </li>
  ),
)
BreadcrumbSeparator.displayName = 'BreadcrumbSeparator'

const BreadcrumbEllipsis = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'> & { text?: string }
>(({ className, text = 'More', ...props }, ref) => (
  <span
    className={cn('flex size-5 items-center justify-center [&>svg]:size-4', className)}
    role="img"
    aria-label={text}
    ref={ref}
    {...props}
    data-slot="breadcrumb-ellipsis">
    <MoreHorizontal aria-hidden="true" className="size-4" />
  </span>
))
BreadcrumbEllipsis.displayName = 'BreadcrumbEllipsis'

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
}
