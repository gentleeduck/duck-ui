'use client'

import { cn } from '@gentleduck/libs/cn'
import * as CommandPrimitive from '@gentleduck/primitives/command'
import { Search } from 'lucide-react'
import * as React from 'react'
import { useKeysLabel } from '../_internal/keys-label'
import { ShortcutBinder } from '../_internal/shortcut-binder'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../dialog'
import { ScrollArea } from '../scroll-area'
import type { ICommandBadgeProps, ICommandDialogProps } from './command.types'

const Command = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Root
    ref={ref}
    className={cn(
      'flex size-full max-w-162.5 flex-col overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground',
      className,
    )}
    {...props}
  />
))
Command.displayName = CommandPrimitive.Root.displayName

const CommandInput = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Input>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> & {
    wrapperClassName?: string
    children?: React.ReactNode
  }
>(({ className, wrapperClassName, placeholder = 'Search…', autoFocus = false, children, ...props }, ref) => (
  <div
    className={cn(
      'mb-1 flex h-8 items-center gap-2 rounded-lg border border-input/30 bg-input/30 px-2',
      wrapperClassName,
    )}
    data-slot="command-input-wrapper">
    <Search aria-hidden="true" className="size-4 shrink-0 opacity-50" />
    <CommandPrimitive.Input
      ref={ref}
      // A placeholder is not an accessible name; the ellipsis is a typing hint, so the name drops it.
      aria-label={placeholder?.replace(/…$/, '')}
      autoComplete="off"
      autoFocus={autoFocus}
      spellCheck={false}
      placeholder={placeholder}
      className={cn(
        'flex h-full w-full bg-transparent text-base outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        className,
      )}
      {...props}
    />
    {children}
  </div>
))
CommandInput.displayName = CommandPrimitive.Input.displayName

// A modal's scroll lock cancels wheel and touchmove on document, and a popover's list is portalled outside it.
const stopScrollPropagation = (event: React.SyntheticEvent) => {
  event.stopPropagation()
}

// Off, the list draws no highlight, so its items draw their own.
const CommandHighlightContext = React.createContext(true)

// One highlight slides to the item the keys or the pointer highlight, so an item changes only its text.
const COMMAND_HIGHLIGHT_CLASSNAME =
  'rounded-lg bg-accent opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

const CommandList = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List> & {
    scrollRef?: React.Ref<HTMLDivElement>
    /** A highlight that slides to the item the pointer or the keys are on. Off, each item draws its own. */
    highlight?: boolean
  }
>(({ className, scrollRef, children, highlight = true, ...props }, ref) => (
  // The cap is on the viewport, the box that scrolls; on the list its items spill past it.
  <CommandHighlightContext.Provider value={highlight}>
    <ScrollArea
      className="overflow-x-hidden"
      onTouchMove={stopScrollPropagation}
      onWheel={stopScrollPropagation}
      focusable={false}
      viewportClassName={cn('max-h-72 scroll-py-1 overflow-x-hidden overscroll-contain', className)}
      viewportRef={scrollRef}>
      <CommandPrimitive.List ref={ref} className="relative focus:outline-hidden" {...props}>
        {highlight && <CommandPrimitive.Highlight className={COMMAND_HIGHLIGHT_CLASSNAME} />}
        {children}
      </CommandPrimitive.List>
    </ScrollArea>
  </CommandHighlightContext.Provider>
))
CommandList.displayName = CommandPrimitive.List.displayName

const CommandEmpty = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Empty ref={ref} className={cn('py-6 text-center text-sm', className)} {...props} />
))
CommandEmpty.displayName = CommandPrimitive.Empty.displayName

const CommandLoading = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Loading>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Loading>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Loading
    ref={ref}
    className={cn('py-6 text-center text-muted-foreground text-sm', className)}
    {...props}
  />
))
CommandLoading.displayName = CommandPrimitive.Loading.displayName

// The count is for a screen reader. A class such as not-sr-only shows it.
const CommandStatus = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Status>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Status>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Status ref={ref} className={cn('sr-only', className)} {...props} />
))
CommandStatus.displayName = CommandPrimitive.Status.displayName

const CommandGroup = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      'overflow-hidden text-foreground *:data-[slot="command-group-heading"]:px-2 *:data-[slot="command-group-heading"]:py-1.5 *:data-[slot="command-group-heading"]:font-medium *:data-[slot="command-group-heading"]:text-muted-foreground *:data-[slot="command-group-heading"]:text-xs',
      className,
    )}
    {...props}
  />
))
CommandGroup.displayName = CommandPrimitive.Group.displayName

export const COMMAND_ITEM_CLASSNAME =
  'group/command-item relative flex cursor-pointer select-none items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-hidden transition-colors data-disabled:cursor-not-allowed data-highlighted:text-accent-foreground data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4'

// With the highlight off, each item draws its own background where it is highlighted.
export const COMMAND_ITEM_FOCUS_CLASSNAME = 'data-highlighted:bg-accent'

const CommandItem = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(({ className, ...props }, ref) => {
  const highlight = React.useContext(CommandHighlightContext)
  return (
    <CommandPrimitive.Item
      ref={ref}
      className={cn(COMMAND_ITEM_CLASSNAME, !highlight && COMMAND_ITEM_FOCUS_CLASSNAME, className)}
      {...props}
    />
  )
})
CommandItem.displayName = CommandPrimitive.Item.displayName

const CommandSeparator = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Separator ref={ref} className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
))
CommandSeparator.displayName = CommandPrimitive.Separator.displayName

const CommandShortcut = React.forwardRef<HTMLElement, ICommandBadgeProps>(
  ({ className, keys, onKeysPressed, variant = 'default', children, ...props }, ref) => {
    const label = useKeysLabel(keys)
    return (
      <kbd
        className={cn(
          'pointer-events-none ms-auto inline-flex h-5 select-none items-center gap-0.5 rounded-sm font-[family-name:system-ui,sans-serif] font-normal text-xs not-italic tracking-widest [&_svg:not([class*=size-])]:size-3',
          variant === 'secondary'
            ? 'bg-secondary px-2 text-secondary-foreground'
            : 'text-muted-foreground group-data-highlighted/command-item:text-foreground',
          className,
        )}
        data-slot="command-badge"
        translate="no"
        ref={ref}
        {...props}>
        {children ?? label}
        {keys && onKeysPressed && <ShortcutBinder handler={onKeysPressed} keys={keys} />}
      </kbd>
    )
  },
)
CommandShortcut.displayName = 'CommandShortcut'

function CommandDialog({
  children,
  shouldFilter,
  loop,
  filter,
  vimBindings,
  disablePointerSelection,
  limit,
  value,
  defaultValue,
  onValueChange,
  contentClassName,
  title = 'Command Palette',
  description = 'Search for commands and navigation items',
  ...props
}: React.ComponentPropsWithoutRef<typeof Dialog> & ICommandDialogProps) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          'top-[max(1rem,calc(50%-15.625rem))] max-h-[calc(100dvh-1rem-max(1rem,calc(50%-15.625rem)))] max-w-full translate-y-0 overflow-hidden rounded-xl p-0 lg:w-175',
          contentClassName,
        )}
        hideClose>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command
          className="max-w-full"
          shouldFilter={shouldFilter}
          loop={loop}
          filter={filter}
          vimBindings={vimBindings}
          disablePointerSelection={disablePointerSelection}
          limit={limit}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}>
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}
CommandDialog.displayName = 'CommandDialog'

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHighlightContext,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
  CommandStatus,
}
