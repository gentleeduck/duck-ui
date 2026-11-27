'use client'

import { cn } from '@gentleduck/libs/cn'
import type { IDirection } from '@gentleduck/primitives/direction'
import { useDirection } from '@gentleduck/primitives/direction'
import * as DrawerPrimitive from '@gentleduck/primitives/drawer'
import * as React from 'react'

type DrawerDirection = DrawerPrimitive.IDrawer.Direction

// Here left and right follow the reading direction, as the sheet's sides do; start and end already do.
function resolveDrawerDirection(direction: DrawerDirection, dir: IDirection.Kind): DrawerDirection {
  if (dir !== 'rtl') return direction
  if (direction === 'left') return 'right'
  if (direction === 'right') return 'left'
  return direction
}

function Drawer({
  direction: drawerDirection = 'bottom',
  dir,
  ...props
}: React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Root>) {
  const direction = useDirection(dir)
  return (
    <DrawerPrimitive.Root dir={direction} direction={resolveDrawerDirection(drawerDirection, direction)} {...props} />
  )
}
Drawer.displayName = 'Drawer'

/** A drawer opened from another drawer's content; the one behind scales back while it is open. */
function DrawerNestedRoot({
  direction: drawerDirection = 'bottom',
  dir,
  ...props
}: React.ComponentPropsWithoutRef<typeof DrawerPrimitive.NestedRoot>) {
  const direction = useDirection(dir)
  return (
    <DrawerPrimitive.NestedRoot
      dir={direction}
      direction={resolveDrawerDirection(drawerDirection, direction)}
      {...props}
    />
  )
}
DrawerNestedRoot.displayName = 'DrawerNestedRoot'

const DrawerTrigger: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Trigger> &
    React.RefAttributes<React.ComponentRef<typeof DrawerPrimitive.Trigger>>
> = React.forwardRef((props, ref) => <DrawerPrimitive.Trigger ref={ref} {...props} data-slot="drawer-trigger" />)
DrawerTrigger.displayName = 'DrawerTrigger'

function DrawerPortal(props: React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal {...props} />
}
DrawerPortal.displayName = 'DrawerPortal'

const DrawerClose: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Close> &
    React.RefAttributes<React.ComponentRef<typeof DrawerPrimitive.Close>>
> = React.forwardRef((props, ref) => <DrawerPrimitive.Close ref={ref} {...props} data-slot="drawer-close" />)
DrawerClose.displayName = 'DrawerClose'

// The drawer's own curve and length, which snap points and drags use too.
const DRAWER_MOTION = 'duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]'

const DrawerOverlay: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay> &
    React.RefAttributes<React.ComponentRef<typeof DrawerPrimitive.Overlay>>
> = React.forwardRef(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-[var(--overlay,rgb(0_0_0/0.3))] supports-backdrop-filter:backdrop-blur-xs',
      // A steady fade: on the drawer's curve the blur crossed half strength in a frame and switched on or off at once.
      'duration-300 ease-linear data-[state=closed]:duration-200',
      'data-[state=closed]:fade-out-0 data-[state=closed]:animate-out',
      // Snap points fade the overlay themselves.
      'not-data-snap-points:data-[state=open]:fade-in-0 not-data-snap-points:data-[state=open]:animate-in',
      className,
    )}
    {...props}
    data-slot="drawer-overlay"
  />
))
DrawerOverlay.displayName = 'DrawerOverlay'

const DrawerHandle: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Handle> &
    React.RefAttributes<React.ComponentRef<typeof DrawerPrimitive.Handle>>
> = React.forwardRef(({ className, ...props }, ref) => (
  <DrawerPrimitive.Handle
    ref={ref}
    className={cn(
      'relative mx-auto mt-4 hidden h-1.5 w-25 shrink-0 cursor-grab touch-pan-y rounded-full bg-muted group-data-[direction=bottom]/drawer-content:block',
      'outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
      // A 44px target around the bar.
      '[&>span]:-translate-1/2 [&>span]:absolute [&>span]:top-1/2 [&>span]:left-1/2 [&>span]:size-11',
      className,
    )}
    {...props}
  />
))
DrawerHandle.displayName = 'DrawerHandle'

const DrawerContent: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> & {
    dir?: IDirection.Kind
    overlayProps?: React.ComponentPropsWithoutRef<typeof DrawerOverlay>
  } & React.RefAttributes<React.ComponentRef<typeof DrawerPrimitive.Content>>
> = React.forwardRef(({ className, children, dir, overlayProps, ...props }, ref) => {
  const direction = useDirection(dir)

  return (
    <DrawerPortal>
      <DrawerOverlay {...overlayProps} />
      <DrawerPrimitive.Content
        ref={ref}
        dir={direction}
        className={cn(
          'group/drawer-content fixed z-50 flex h-auto flex-col bg-popover text-popover-foreground text-sm will-change-transform [@media(hover:hover)_and_(pointer:fine)]:select-none',
          DRAWER_MOTION,
          // Leaving, it speeds up off the screen; easing out, its last strip crawled along the edge for a third of a second.
          'data-[state=closed]:duration-200 data-[state=closed]:ease-[cubic-bezier(0.3,0.2,0.75,0.6)]',
          // Snap points slide the drawer in themselves; an exit has no start frame, so a close after a drag leaves from where the drag let go.
          'data-[state=closed]:animate-out not-data-snap-points:data-[state=open]:animate-in',
          'data-[direction=top]:data-[state=closed]:slide-out-to-top data-[direction=top]:data-[state=open]:slide-in-from-top data-[direction=top]:inset-x-0 data-[direction=top]:top-0 data-[direction=top]:mb-24 data-[direction=top]:max-h-[80dvh] data-[direction=top]:rounded-b-xl data-[direction=top]:border-b',
          'data-[direction=bottom]:data-[state=closed]:slide-out-to-bottom data-[direction=bottom]:data-[state=open]:slide-in-from-bottom data-[direction=bottom]:inset-x-0 data-[direction=bottom]:bottom-0 data-[direction=bottom]:mt-24 data-[direction=bottom]:max-h-[80dvh] data-[direction=bottom]:rounded-t-xl data-[direction=bottom]:border-t data-[direction=bottom]:pb-[env(safe-area-inset-bottom)]',
          'data-[direction=right]:data-[state=closed]:slide-out-to-right data-[direction=right]:data-[state=open]:slide-in-from-right data-[direction=right]:inset-y-0 data-[direction=right]:right-0 data-[direction=right]:w-3/4 data-[direction=right]:border-l data-[direction=right]:sm:max-w-sm',
          'data-[direction=left]:data-[state=closed]:slide-out-to-left data-[direction=left]:data-[state=open]:slide-in-from-left data-[direction=left]:inset-y-0 data-[direction=left]:left-0 data-[direction=left]:w-3/4 data-[direction=left]:border-r data-[direction=left]:sm:max-w-sm',
          // Fills the gap a drag past the open edge would show.
          "not-data-custom-container:after:absolute not-data-custom-container:after:bg-inherit not-data-custom-container:after:content-['']",
          'data-[direction=bottom]:after:inset-x-0 data-[direction=bottom]:after:top-full data-[direction=bottom]:after:h-[200%]',
          'data-[direction=top]:after:inset-x-0 data-[direction=top]:after:bottom-full data-[direction=top]:after:h-[200%]',
          'data-[direction=left]:after:inset-y-0 data-[direction=left]:after:right-full data-[direction=left]:after:w-[200%]',
          'data-[direction=right]:after:inset-y-0 data-[direction=right]:after:left-full data-[direction=right]:after:w-[200%]',
          className,
        )}
        {...props}>
        <DrawerHandle />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
})
DrawerContent.displayName = 'DrawerContent'

const DrawerHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('grid gap-1.5 p-4 **:text-center sm:**:text-start', className)}
      {...props}
      data-slot="drawer-header"
    />
  ),
)
DrawerHeader.displayName = 'DrawerHeader'

const DrawerFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { dir?: IDirection.Kind }>(
  ({ className, dir, ...props }, ref) => {
    const direction = useDirection(dir)
    return (
      <div
        ref={ref}
        dir={direction}
        className={cn(
          // A bottom drawer pads itself for the home indicator; the strip takes that padding inside, so it meets the edge.
          'mt-auto flex flex-col gap-2 border-t bg-muted/50 p-4 group-data-[direction=top]/drawer-content:rounded-b-xl group-data-[direction=bottom]/drawer-content:last:-mb-[env(safe-area-inset-bottom)] group-data-[direction=bottom]/drawer-content:last:pb-[calc(1rem+env(safe-area-inset-bottom))]',
          className,
        )}
        {...props}
        data-slot="drawer-footer"
      />
    )
  },
)
DrawerFooter.displayName = 'DrawerFooter'

const DrawerTitle: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title> & { dir?: IDirection.Kind } & React.RefAttributes<
      React.ComponentRef<typeof DrawerPrimitive.Title>
    >
> = React.forwardRef(({ className, dir, ...props }, ref) => {
  const direction = useDirection(dir)
  return (
    <DrawerPrimitive.Title
      ref={ref}
      dir={direction}
      className={cn('text-balance font-semibold text-foreground text-lg leading-tight tracking-tight', className)}
      data-slot="drawer-title"
      {...props}
    />
  )
})
DrawerTitle.displayName = 'DrawerTitle'

const DrawerDescription: React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description> & { dir?: IDirection.Kind } & React.RefAttributes<
      React.ComponentRef<typeof DrawerPrimitive.Description>
    >
> = React.forwardRef(({ className, dir, ...props }, ref) => {
  const direction = useDirection(dir)
  return (
    <DrawerPrimitive.Description
      ref={ref}
      dir={direction}
      className={cn('text-muted-foreground text-sm', className)}
      data-slot="drawer-description"
      {...props}
    />
  )
})
DrawerDescription.displayName = 'DrawerDescription'

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerNestedRoot,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
