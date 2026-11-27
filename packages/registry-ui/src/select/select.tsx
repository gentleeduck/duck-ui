'use client'

import { cn } from '@gentleduck/libs/cn'
import * as SelectPrimitive from '@gentleduck/primitives/select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import * as React from 'react'
import type { ISelectContentProps, ISelectTriggerProps } from './select.types'

const Select = SelectPrimitive.Root
Select.displayName = 'Select'

const SelectGroup = SelectPrimitive.Group
SelectGroup.displayName = 'SelectGroup'

const SelectValue = SelectPrimitive.Value

// Off, the list draws no highlight, so its items draw their own focus.
const SelectHighlightContext = React.createContext(true)
SelectValue.displayName = 'SelectValue'

const SelectTrigger = React.forwardRef<React.ComponentRef<typeof SelectPrimitive.Trigger>, ISelectTriggerProps>(
  ({ className, children, ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      data-slot="select-trigger"
      className={cn(
        'flex h-9 min-w-32 max-w-full cursor-pointer select-none items-center justify-between gap-1.5 whitespace-nowrap rounded-md border border-input bg-transparent py-2 ps-2.5 pe-2 text-sm shadow-xs transition-[color,background-color,border-color,box-shadow] duration-200 ease-(--gentleduck-motion-ease) focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring enabled:hover:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive data-placeholder:text-muted-foreground dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:enabled:hover:bg-input/50 [&>span]:line-clamp-1 [&>span]:min-w-0',
        className,
      )}
      {...props}>
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  ),
)
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectScrollUpButton = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn('z-10 flex cursor-default items-center justify-center bg-popover py-1', className)}
    {...props}>
    <ChevronUp aria-hidden="true" className="size-4" />
  </SelectPrimitive.ScrollUpButton>
))
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn('z-10 flex cursor-default items-center justify-center bg-popover py-1', className)}
    {...props}>
    <ChevronDown aria-hidden="true" className="size-4" />
  </SelectPrimitive.ScrollDownButton>
))
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName

// One highlight slides to each item that takes focus, so a fast pointer still passes over the items it skips.
/** The primitive's highlight, sliding from option to option under the pointer and the keyboard. */
const SelectHighlight = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Highlight>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Highlight>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Highlight
    ref={ref}
    className={cn(
      'rounded-sm bg-accent opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none',
      className,
    )}
    {...props}
  />
))
SelectHighlight.displayName = SelectPrimitive.Highlight.displayName

const SelectContent = React.forwardRef<React.ComponentRef<typeof SelectPrimitive.Content>, ISelectContentProps>(
  ({ className, children, position = 'popper', highlight = true, ...props }, ref) => (
    <SelectHighlightContext.Provider value={highlight}>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          ref={ref}
          className={cn(
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 max-h-(--gentleduck-select-content-available-height) min-w-36 origin-(--gentleduck-select-content-transform-origin) overflow-y-auto overflow-x-hidden overscroll-contain rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 data-[state=closed]:animate-out data-[state=open]:animate-in',
            position === 'popper' &&
              'data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1',
            'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
            className,
          )}
          position={position}
          {...props}>
          <SelectScrollUpButton />
          <SelectPrimitive.Viewport
            className={cn(
              'p-1',
              position === 'popper' &&
                'h-(--gentleduck-select-trigger-height) w-full min-w-(--gentleduck-select-trigger-width)',
            )}>
            {highlight && <SelectHighlight />}
            {children}
          </SelectPrimitive.Viewport>
          <SelectScrollDownButton />
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectHighlightContext.Provider>
  ),
)
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label ref={ref} className={cn('px-2 py-1.5 font-semibold text-sm', className)} {...props} />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>>(
  ({ className, children, ...props }, ref) => {
    const highlight = React.useContext(SelectHighlightContext)
    return (
      <SelectPrimitive.Item
        ref={ref}
        className={cn(
          'relative flex w-full cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-2 pe-8 text-sm outline-hidden focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
          !highlight && 'focus:bg-accent',
          className,
        )}
        {...props}>
        <span className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
          <SelectPrimitive.ItemIndicator>
            <Check aria-hidden="true" className="size-4" />
          </SelectPrimitive.ItemIndicator>
        </span>
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      </SelectPrimitive.Item>
    )
  },
)
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('pointer-events-none -mx-1 my-1 h-px bg-border', className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectHighlight,
  SelectHighlightContext,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
