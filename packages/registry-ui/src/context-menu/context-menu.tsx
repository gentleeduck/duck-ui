'use client'

import { cn } from '@gentleduck/libs/cn'
import * as ContextMenuPrimitive from '@gentleduck/primitives/context-menu'
import type { IPortal } from '@gentleduck/primitives/portal'
import type { Variants } from '@gentleduck/variants'
import { Check, ChevronRight, Circle } from 'lucide-react'
import * as React from 'react'
import { useKeysLabel } from '../_internal/keys-label'
import { ShortcutBinder } from '../_internal/shortcut-binder'
import {
  contextMenuContentStyle,
  contextMenuHighlightStyle,
  contextMenuItemFocusVariants,
  contextMenuItemVariants,
  contextMenuSubContentStyle,
} from './context-menu.constants'

const ContextMenu = ContextMenuPrimitive.Root

const ContextMenuTrigger = ContextMenuPrimitive.Trigger

const ContextMenuGroup = ContextMenuPrimitive.Group

const ContextMenuPortal = ContextMenuPrimitive.Portal

const ContextMenuSub = ContextMenuPrimitive.Sub

const ContextMenuContainerContext = React.createContext<IPortal.IProps['container']>(undefined)

// Off, the menu draws no highlight, so its items draw their own focus.
const ContextMenuHighlightContext = React.createContext(true)

const ContextMenuRadioGroup = ContextMenuPrimitive.RadioGroup

const ContextMenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(({ className, inset, children, ...props }, ref) => {
  const highlight = React.useContext(ContextMenuHighlightContext)
  return (
    <ContextMenuPrimitive.SubTrigger
      ref={ref}
      className={cn(
        'relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus:text-accent-foreground data-disabled:cursor-not-allowed data-[state=open]:bg-accent data-[state=open]:text-accent-foreground data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && contextMenuItemFocusVariants(),
        inset && 'ps-8',
        className,
      )}
      {...props}>
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto rtl:rotate-180" />
    </ContextMenuPrimitive.SubTrigger>
  )
})
ContextMenuSubTrigger.displayName = ContextMenuPrimitive.SubTrigger.displayName

export interface IContextMenuSubContentProps
  extends React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubContent> {
  /** As the menu's `highlight`, which it takes unless given its own. */
  highlight?: boolean
}

const ContextMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.SubContent>,
  IContextMenuSubContentProps
>(({ className, children, collisionPadding = 10, sideOffset = 8, alignOffset = -5, highlight: own, ...props }, ref) => {
  const menu = React.useContext(ContextMenuHighlightContext)
  const highlight = own ?? menu
  return (
    <ContextMenuHighlightContext.Provider value={highlight}>
      {/* Inside its menu, the menu's closing zoom would hold this fixed box and carry it off its trigger. */}
      <ContextMenuPrimitive.Portal
        container={React.useContext(ContextMenuContainerContext)}
        forceMount={props.forceMount}>
        <ContextMenuPrimitive.SubContent
          ref={ref}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          className={cn(
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
            'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
            contextMenuSubContentStyle,
            className,
          )}
          {...props}>
          {props.asChild ? (
            children
          ) : (
            <>
              {highlight && <ContextMenuPrimitive.Highlight className={contextMenuHighlightStyle} />}
              {children}
            </>
          )}
        </ContextMenuPrimitive.SubContent>
      </ContextMenuPrimitive.Portal>
    </ContextMenuHighlightContext.Provider>
  )
})
ContextMenuSubContent.displayName = ContextMenuPrimitive.SubContent.displayName

export interface IContextMenuContentProps extends React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content> {
  /** Where the content portals to, in place of `document.body`: an element, or a ref to one. */
  container?: IPortal.IProps['container']
  /** A highlight that slides to the item the pointer or the keys are on. Off, each item draws its own focus. */
  highlight?: boolean
}

const ContextMenuContent = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Content>,
  IContextMenuContentProps
>(({ className, children, container, collisionPadding = 10, highlight = true, ...props }, ref) => (
  <ContextMenuContainerContext.Provider value={container}>
    <ContextMenuHighlightContext.Provider value={highlight}>
      <ContextMenuPrimitive.Portal container={container} forceMount={props.forceMount}>
        <ContextMenuPrimitive.Content
          ref={ref}
          collisionPadding={collisionPadding}
          className={cn(
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
            'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
            contextMenuContentStyle,
            className,
          )}
          {...props}>
          {props.asChild ? (
            children
          ) : (
            <>
              {highlight && <ContextMenuPrimitive.Highlight className={contextMenuHighlightStyle} />}
              {children}
            </>
          )}
        </ContextMenuPrimitive.Content>
      </ContextMenuPrimitive.Portal>
    </ContextMenuHighlightContext.Provider>
  </ContextMenuContainerContext.Provider>
))
ContextMenuContent.displayName = ContextMenuPrimitive.Content.displayName

const ContextMenuItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item> &
    Variants.VariantProps<typeof contextMenuItemVariants> & {
      inset?: boolean
    }
>(({ className, inset, variant = 'default', ...props }, ref) => {
  const highlight = React.useContext(ContextMenuHighlightContext)
  return (
    <ContextMenuPrimitive.Item
      ref={ref}
      className={cn(
        contextMenuItemVariants({ variant }),
        !highlight && contextMenuItemFocusVariants({ variant }),
        inset && 'ps-8',
        className,
      )}
      data-variant={variant}
      {...props}
    />
  )
})
ContextMenuItem.displayName = ContextMenuPrimitive.Item.displayName

const ContextMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => {
  const highlight = React.useContext(ContextMenuHighlightContext)
  return (
    <ContextMenuPrimitive.CheckboxItem
      ref={ref}
      className={cn(
        'group/context-menu-item relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-8 pe-2 text-sm outline-hidden focus:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && contextMenuItemFocusVariants(),
        className,
      )}
      checked={checked}
      {...props}>
      <span className="pointer-events-none absolute start-2 flex items-center justify-center">
        <ContextMenuPrimitive.ItemIndicator>
          <Check aria-hidden="true" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
})
ContextMenuCheckboxItem.displayName = ContextMenuPrimitive.CheckboxItem.displayName

const ContextMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => {
  const highlight = React.useContext(ContextMenuHighlightContext)
  return (
    <ContextMenuPrimitive.RadioItem
      ref={ref}
      className={cn(
        'group/context-menu-item relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-8 pe-2 text-sm outline-hidden focus:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && contextMenuItemFocusVariants(),
        className,
      )}
      {...props}>
      <span className="pointer-events-none absolute start-2 flex size-4 items-center justify-center">
        <ContextMenuPrimitive.ItemIndicator>
          <Circle aria-hidden="true" className="size-2 fill-current" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
})
ContextMenuRadioItem.displayName = ContextMenuPrimitive.RadioItem.displayName

const ContextMenuLabel = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <ContextMenuPrimitive.Label
    ref={ref}
    className={cn('px-2 py-1.5 font-semibold text-foreground text-sm', inset && 'ps-8', className)}
    {...props}
  />
))
ContextMenuLabel.displayName = ContextMenuPrimitive.Label.displayName

const ContextMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Separator ref={ref} className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
))
ContextMenuSeparator.displayName = ContextMenuPrimitive.Separator.displayName

interface IContextMenuShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  keys?: string
  onKeysPressed?: () => void
}

const ContextMenuShortcut = React.forwardRef<HTMLSpanElement, IContextMenuShortcutProps>(
  ({ className, keys, onKeysPressed, children, ...props }, ref) => {
    const label = useKeysLabel(keys)
    return (
      <>
        <span
          ref={ref}
          data-slot="context-menu-shortcut"
          dir="ltr"
          translate="no"
          className={cn(
            'ms-auto font-[family-name:system-ui,sans-serif] font-normal text-muted-foreground text-xs not-italic tracking-widest group-focus/context-menu-item:text-accent-foreground',
            className,
          )}
          {...props}>
          {children ?? label}
        </span>
        {keys && onKeysPressed ? <ShortcutBinder keys={keys} handler={onKeysPressed} /> : null}
      </>
    )
  },
)
ContextMenuShortcut.displayName = 'ContextMenuShortcut'

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContainerContext,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuHighlightContext,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
