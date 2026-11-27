'use client'

import { cn } from '@gentleduck/libs/cn'
import { useControllableState } from '@gentleduck/primitives/hooks/use-controllable-state'
import * as MenubarPrimitive from '@gentleduck/primitives/menubar'
import type { IPortal } from '@gentleduck/primitives/portal'
import { Check, ChevronRight, Circle } from 'lucide-react'
import * as React from 'react'
import { useKeysLabel } from '../_internal/keys-label'
import { ShortcutBinder } from '../_internal/shortcut-binder'
import {
  menubarContentStyle,
  menubarHighlightStyle,
  menubarItemFocusStyle,
  menubarSubContentStyle,
  menubarTriggerFocusStyle,
} from './menubar.constants'

const MenubarGroup = MenubarPrimitive.Group
const MenubarPortal = MenubarPrimitive.Portal
const MenubarRadioGroup = MenubarPrimitive.RadioGroup
const MenubarSub = MenubarPrimitive.Sub

const MenubarValueContext = React.createContext('')
const MenubarMenuValueContext = React.createContext<string | null>(null)
const MenubarContainerContext = React.createContext<IPortal.IProps['container']>(undefined)
// Off, the menu draws no highlight, so its items draw their own focus.
const MenubarHighlightContext = React.createContext(true)
// Off, the bar draws no highlight, so its triggers draw their own hover, focus and open state.
const MenubarBarHighlightContext = React.createContext(true)

export interface IMenubarProps extends React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Root> {
  /** A highlight that slides to the trigger the pointer or the keys are on, and stays on the open menu's. */
  highlight?: boolean
}

const Menubar = React.forwardRef<React.ComponentRef<typeof MenubarPrimitive.Root>, IMenubarProps>(
  ({ className, value: valueProp, defaultValue, onValueChange, highlight = true, children, ...props }, ref) => {
    const [value, setValue] = useControllableState({
      caller: 'Menubar',
      defaultProp: defaultValue ?? '',
      onChange: onValueChange,
      prop: valueProp,
    })

    return (
      <MenubarValueContext.Provider value={value}>
        <MenubarBarHighlightContext.Provider value={highlight}>
          <MenubarPrimitive.Root
            ref={ref}
            className={cn(
              'relative flex h-9 max-w-full items-center gap-1 overflow-x-auto rounded-md border p-1 shadow-xs data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
              className,
            )}
            onValueChange={setValue}
            value={value}
            {...props}>
            {props.asChild ? (
              children
            ) : (
              <>
                {highlight && (
                  <MenubarPrimitive.Highlight className={menubarHighlightStyle} data-slot="menubar-highlight" />
                )}
                {children}
              </>
            )}
          </MenubarPrimitive.Root>
        </MenubarBarHighlightContext.Provider>
      </MenubarValueContext.Provider>
    )
  },
)
Menubar.displayName = MenubarPrimitive.Root.displayName

function MenubarMenu({ value: valueProp, ...props }: React.ComponentProps<typeof MenubarPrimitive.Menu>) {
  const id = React.useId()
  const value = valueProp ?? id

  return (
    <MenubarMenuValueContext.Provider value={value}>
      <MenubarPrimitive.Menu value={value} {...props} />
    </MenubarMenuValueContext.Provider>
  )
}

/** Whether this menu is open, and whether another menu on the bar opened in its place, which closes it at once. */
function useMenubarMenuState() {
  const bar = React.useContext(MenubarValueContext)
  const menu = React.useContext(MenubarMenuValueContext)
  return { open: bar === menu, replaced: bar !== '' && bar !== menu }
}

const MenubarTrigger = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Trigger>
>(({ className, ...props }, ref) => {
  const highlight = React.useContext(MenubarBarHighlightContext)
  return (
    <MenubarPrimitive.Trigger
      ref={ref}
      className={cn(
        'relative flex cursor-default select-none items-center rounded-sm px-2 py-[3px] font-medium text-sm outline-hidden focus:text-accent-foreground data-disabled:cursor-not-allowed data-[state=open]:text-accent-foreground data-disabled:opacity-50',
        !highlight && menubarTriggerFocusStyle,
        className,
      )}
      {...props}
    />
  )
})

MenubarTrigger.displayName = MenubarPrimitive.Trigger.displayName

const MenubarSubTrigger = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(({ className, inset, children, ...props }, ref) => {
  const highlight = React.useContext(MenubarHighlightContext)
  return (
    <MenubarPrimitive.SubTrigger
      ref={ref}
      className={cn(
        'relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus:text-accent-foreground data-disabled:cursor-not-allowed data-[state=open]:bg-accent data-[state=open]:text-accent-foreground data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4',
        !highlight && menubarItemFocusStyle,
        inset && 'ps-8',
        className,
      )}
      {...props}>
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto size-4 rtl:rotate-180" />
    </MenubarPrimitive.SubTrigger>
  )
})
MenubarSubTrigger.displayName = MenubarPrimitive.SubTrigger.displayName

export interface IMenubarSubContentProps extends React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubContent> {
  /** As the menu's `highlight`, which it takes unless given its own. */
  highlight?: boolean
}

const MenubarSubContent = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.SubContent>,
  IMenubarSubContentProps
>(({ className, children, sideOffset = 8, alignOffset = -4, highlight: own, ...props }, ref) => {
  const menu = React.useContext(MenubarHighlightContext)
  const highlight = own ?? menu
  return (
    <MenubarHighlightContext.Provider value={highlight}>
      {/* Inside its menu, the menu's closing zoom would hold this fixed box and carry it off its trigger. */}
      <MenubarPrimitive.Portal container={React.useContext(MenubarContainerContext)} forceMount={props.forceMount}>
        <MenubarPrimitive.SubContent
          ref={ref}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          className={cn(
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
            'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
            menubarSubContentStyle,
            className,
          )}
          {...props}>
          {props.asChild ? (
            children
          ) : (
            <>
              {highlight && <MenubarPrimitive.Highlight className={menubarHighlightStyle} />}
              {children}
            </>
          )}
        </MenubarPrimitive.SubContent>
      </MenubarPrimitive.Portal>
    </MenubarHighlightContext.Provider>
  )
})
MenubarSubContent.displayName = MenubarPrimitive.SubContent.displayName

export interface IMenubarContentProps extends React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Content> {
  /** Where the content portals to, in place of `document.body`: an element, or a ref to one. */
  container?: IPortal.IProps['container']
  /** A highlight that slides to the item the pointer or the keys are on. Off, each item draws its own focus. */
  highlight?: boolean
}

const MenubarContent = React.forwardRef<React.ComponentRef<typeof MenubarPrimitive.Content>, IMenubarContentProps>(
  (
    { className, align = 'start', alignOffset = -4, sideOffset = 8, children, container, highlight = true, ...props },
    ref,
  ) => {
    const { replaced } = useMenubarMenuState()

    return (
      <MenubarContainerContext.Provider value={container}>
        <MenubarHighlightContext.Provider value={highlight}>
          <MenubarPrimitive.Portal container={container} forceMount={props.forceMount}>
            <MenubarPrimitive.Content
              ref={ref}
              align={align}
              alignOffset={alignOffset}
              sideOffset={sideOffset}
              className={cn(
                'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
                'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
                replaced && 'animate-none!',
                menubarContentStyle,
                className,
              )}
              {...props}>
              {props.asChild ? (
                children
              ) : (
                <>
                  {highlight && <MenubarPrimitive.Highlight className={menubarHighlightStyle} />}
                  {children}
                </>
              )}
            </MenubarPrimitive.Content>
          </MenubarPrimitive.Portal>
        </MenubarHighlightContext.Provider>
      </MenubarContainerContext.Provider>
    )
  },
)
MenubarContent.displayName = MenubarPrimitive.Content.displayName

const MenubarItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Item> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => {
  const highlight = React.useContext(MenubarHighlightContext)
  return (
    <MenubarPrimitive.Item
      ref={ref}
      className={cn(
        'group/menubar-item relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && menubarItemFocusStyle,
        inset && 'ps-8',
        className,
      )}
      {...props}
    />
  )
})
MenubarItem.displayName = MenubarPrimitive.Item.displayName

const MenubarCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => {
  const highlight = React.useContext(MenubarHighlightContext)
  return (
    <MenubarPrimitive.CheckboxItem
      ref={ref}
      className={cn(
        'group/menubar-item relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-8 pe-2 text-sm outline-hidden focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && menubarItemFocusStyle,
        className,
      )}
      checked={checked}
      {...props}>
      <span className="pointer-events-none absolute start-2 flex size-4 items-center justify-center">
        <MenubarPrimitive.ItemIndicator>
          <Check aria-hidden="true" className="size-4" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.CheckboxItem>
  )
})
MenubarCheckboxItem.displayName = MenubarPrimitive.CheckboxItem.displayName

const MenubarRadioItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => {
  const highlight = React.useContext(MenubarHighlightContext)
  return (
    <MenubarPrimitive.RadioItem
      ref={ref}
      className={cn(
        'group/menubar-item relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-8 pe-2 text-sm outline-hidden focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && menubarItemFocusStyle,
        className,
      )}
      {...props}>
      <span className="pointer-events-none absolute start-2 flex size-4 items-center justify-center">
        <MenubarPrimitive.ItemIndicator>
          <Circle aria-hidden="true" className="size-2 fill-current" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.RadioItem>
  )
})
MenubarRadioItem.displayName = MenubarPrimitive.RadioItem.displayName

const MenubarLabel = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Label
    ref={ref}
    className={cn('px-2 py-1.5 font-semibold text-sm', inset && 'ps-8', className)}
    {...props}
  />
))
MenubarLabel.displayName = MenubarPrimitive.Label.displayName

const MenubarSeparator = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Separator ref={ref} className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
))
MenubarSeparator.displayName = MenubarPrimitive.Separator.displayName

interface IMenubarShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  keys?: string
  onKeysPressed?: () => void
}

const MenubarShortcut = React.forwardRef<HTMLSpanElement, IMenubarShortcutProps>(
  ({ className, keys, onKeysPressed, children, ...props }, ref) => {
    const label = useKeysLabel(keys)
    return (
      <>
        <span
          ref={ref}
          data-slot="menubar-shortcut"
          translate="no"
          className={cn(
            'ms-auto font-[family-name:system-ui,sans-serif] font-normal text-muted-foreground text-xs not-italic tracking-widest group-focus/menubar-item:text-accent-foreground',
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
MenubarShortcut.displayName = 'MenubarShortcut'

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContainerContext,
  MenubarContent,
  MenubarGroup,
  MenubarHighlightContext,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  useMenubarMenuState,
}
