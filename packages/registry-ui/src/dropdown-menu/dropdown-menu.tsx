'use client'

import { cn } from '@gentleduck/libs/cn'
import * as DropdownMenuPrimitive from '@gentleduck/primitives/dropdown-menu'
import type { Variants } from '@gentleduck/variants'
import { Check, ChevronRight, Circle } from 'lucide-react'
import * as React from 'react'
import { createPortal } from 'react-dom'
import { useKeysLabel } from '../_internal/keys-label'
import { ShortcutBinder } from '../_internal/shortcut-binder'
import {
  dropdownMenuContentStyle,
  dropdownMenuHighlightStyle,
  dropdownMenuItemFocusVariants,
  dropdownMenuItemVariants,
  dropdownMenuScrollStyle,
  dropdownMenuSubContentStyle,
} from './dropdown-menu.constants'

const DropdownMenu = DropdownMenuPrimitive.Root

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

const DropdownMenuGroup = DropdownMenuPrimitive.Group

const DropdownMenuPortal = DropdownMenuPrimitive.Portal

const DropdownMenuSub = DropdownMenuPrimitive.Sub

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

// Off, the menu draws no highlight, so its items draw their own focus.
const DropdownMenuHighlightContext = React.createContext(true)

// The items scroll in a wrapper that would clip the arrow, so a content hands its arrow a place beside the wrapper. Null
// until that place mounts; undefined outside such a content, where the arrow stays where it is written.
const DropdownMenuArrowSlotContext = React.createContext<HTMLElement | null | undefined>(undefined)

const DropdownMenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(({ className, inset, children, ...props }, ref) => {
  const highlight = React.useContext(DropdownMenuHighlightContext)
  return (
    <DropdownMenuPrimitive.SubTrigger
      ref={ref}
      className={cn(
        'relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-[state=open]:bg-accent data-[state=open]:text-accent-foreground data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && dropdownMenuItemFocusVariants(),
        inset && 'ps-8',
        className,
      )}
      {...props}>
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto rtl:rotate-180" />
    </DropdownMenuPrimitive.SubTrigger>
  )
})
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName

export interface IDropdownMenuSubContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent> {
  /** As the menu's `highlight`, which it takes unless given its own. */
  highlight?: boolean
}

const DropdownMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
  IDropdownMenuSubContentProps
>(({ className, children, collisionPadding = 10, sideOffset = 9, alignOffset = -4, highlight: own, ...props }, ref) => {
  const menu = React.useContext(DropdownMenuHighlightContext)
  const highlight = own ?? menu
  const [arrowSlot, setArrowSlot] = React.useState<HTMLSpanElement | null>(null)
  return (
    <DropdownMenuHighlightContext.Provider value={highlight}>
      <DropdownMenuArrowSlotContext.Provider value={undefined}>
        {/* Inside its menu, the menu's closing zoom would hold this fixed box and carry it off its trigger. */}
        <DropdownMenuPrimitive.Portal forceMount={props.forceMount}>
          <DropdownMenuPrimitive.SubContent
            ref={ref}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            className={cn(
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
              'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
              dropdownMenuSubContentStyle,
              className,
            )}
            {...props}>
            {props.asChild ? (
              children
            ) : (
              <DropdownMenuArrowSlotContext.Provider value={arrowSlot}>
                <div className={dropdownMenuScrollStyle}>
                  {highlight && <DropdownMenuPrimitive.Highlight className={dropdownMenuHighlightStyle} />}
                  {children}
                </div>
                <span className="contents" ref={setArrowSlot} />
              </DropdownMenuArrowSlotContext.Provider>
            )}
          </DropdownMenuPrimitive.SubContent>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuArrowSlotContext.Provider>
    </DropdownMenuHighlightContext.Provider>
  )
})
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName

export interface IDropdownMenuContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> {
  /** A highlight that slides to the item the pointer or the keys are on. Off, each item draws its own focus. */
  highlight?: boolean
}

const DropdownMenuContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
  IDropdownMenuContentProps
>(({ className, sideOffset = 4, children, collisionPadding = 10, highlight = true, ...props }, ref) => {
  const [arrowSlot, setArrowSlot] = React.useState<HTMLSpanElement | null>(null)
  return (
    <DropdownMenuHighlightContext.Provider value={highlight}>
      <DropdownMenuPrimitive.Portal forceMount={props.forceMount}>
        <DropdownMenuPrimitive.Content
          ref={ref}
          collisionPadding={collisionPadding}
          sideOffset={sideOffset}
          className={cn(
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
            'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
            dropdownMenuContentStyle,
            className,
          )}
          {...props}>
          {/* Given through asChild, the caller's element must stay the one the content renders. */}
          {props.asChild ? (
            children
          ) : (
            <DropdownMenuArrowSlotContext.Provider value={arrowSlot}>
              <div className={dropdownMenuScrollStyle}>
                {highlight && <DropdownMenuPrimitive.Highlight className={dropdownMenuHighlightStyle} />}
                {children}
              </div>
              <span className="contents" ref={setArrowSlot} />
            </DropdownMenuArrowSlotContext.Provider>
          )}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuHighlightContext.Provider>
  )
})
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName

const DropdownMenuArrow = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Arrow>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Arrow>
>(({ className, style, ...props }, ref) => {
  const slot = React.useContext(DropdownMenuArrowSlotContext)
  const arrow = (
    <DropdownMenuPrimitive.Arrow
      ref={ref}
      asChild
      width={14}
      height={7}
      className={cn(className)}
      {...props}
      overflow="visible"
      style={style}>
      <g>
        {/* Fill before the outline, so the 1px line sits on the curve like the content border. */}
        <path d="M 0,-2 L 30,-2 L 30,0 C 24,0 16.5,10 15,10 C 13.5,10 6,0 0,0 Z" fill="var(--popover)" />
        {/* non-scaling-stroke keeps it 1px under the uneven 30x10 to 14x7 scale. */}
        <path
          d="M 0,0 C 6,0 13.5,10 15,10 C 16.5,10 24,0 30,0"
          fill="none"
          stroke="var(--dropdown-menu-border-color)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </DropdownMenuPrimitive.Arrow>
  )
  if (slot === undefined) return arrow
  return slot && createPortal(arrow, slot)
})
DropdownMenuArrow.displayName = 'DropdownMenuArrow'

const DropdownMenuItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> &
    Variants.VariantProps<typeof dropdownMenuItemVariants> & {
      inset?: boolean
    }
>(({ className, inset, variant = 'default', ...props }, ref) => {
  const highlight = React.useContext(DropdownMenuHighlightContext)
  return (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={cn(
        dropdownMenuItemVariants({ variant }),
        !highlight && dropdownMenuItemFocusVariants({ variant }),
        inset && 'ps-8',
        className,
      )}
      data-variant={variant}
      {...props}
    />
  )
})
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => {
  const highlight = React.useContext(DropdownMenuHighlightContext)
  return (
    <DropdownMenuPrimitive.CheckboxItem
      ref={ref}
      className={cn(
        'group/dropdown-menu-item relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-8 pe-2 text-sm outline-hidden transition-colors focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && dropdownMenuItemFocusVariants(),
        className,
      )}
      checked={checked}
      {...props}>
      <span className="pointer-events-none absolute start-2 flex items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Check aria-hidden="true" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
})
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName

const DropdownMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => {
  const highlight = React.useContext(DropdownMenuHighlightContext)
  return (
    <DropdownMenuPrimitive.RadioItem
      ref={ref}
      className={cn(
        'group/dropdown-menu-item relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 ps-8 pe-2 text-sm outline-hidden transition-colors focus:text-accent-foreground focus:**:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
        !highlight && dropdownMenuItemFocusVariants(),
        className,
      )}
      {...props}>
      <span className="pointer-events-none absolute start-2 flex size-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Circle aria-hidden="true" className="size-2 fill-current" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
})
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName

const DropdownMenuLabel = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn('px-2 py-1.5 font-semibold text-sm', inset && 'ps-8', className)}
    {...props}
  />
))
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName

const DropdownMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator ref={ref} className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
))
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName

interface IDropdownMenuShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  keys?: string
  onKeysPressed?: () => void
}

const DropdownMenuShortcut = React.forwardRef<HTMLSpanElement, IDropdownMenuShortcutProps>(
  ({ className, keys, onKeysPressed, children, ...props }, ref) => {
    const label = useKeysLabel(keys)
    return (
      <>
        <span
          ref={ref}
          data-slot="dropdown-menu-shortcut"
          translate="no"
          className={cn(
            'ms-auto font-[family-name:system-ui,sans-serif] font-normal text-muted-foreground text-xs not-italic tracking-widest group-focus/dropdown-menu-item:text-accent-foreground',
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
DropdownMenuShortcut.displayName = 'DropdownMenuShortcut'

export {
  DropdownMenu,
  DropdownMenuArrow,
  DropdownMenuArrowSlotContext,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuHighlightContext,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
}
