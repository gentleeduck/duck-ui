import type { IDirection } from '@gentleduck/primitives/direction'
import { cva } from '@gentleduck/variants'
import type { ISidebarProps } from './sidebar.types'

export const SIDEBAR_COOKIE_NAME = 'sidebar_state'
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
export const SIDEBAR_WIDTH = '16rem'
export const SIDEBAR_WIDTH_MOBILE = '18rem'
export const SIDEBAR_WIDTH_ICON = '3rem'
export const SIDEBAR_KEYBOARD_SHORTCUT = 'b'

/**
 * Write the sidebar open state to the cookie used by SSR on the next visit.
 * Hardened with `SameSite=Lax` (CSRF-tightening) and `Secure` on https origins
 * — keeps the open-state opaque to cross-site forgeries.
 */
export function persistSidebarOpen(open: boolean): void {
  if (typeof document === 'undefined') return
  const isSecure = typeof location !== 'undefined' && location.protocol === 'https:'
  const secure = isSecure ? '; Secure' : ''
  document.cookie = `${SIDEBAR_COOKIE_NAME}=${open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax${secure}`
}

/**
 * `side` is flow-relative: `left` is the inline-start edge, so it lands on the right in RTL.
 * Returns the physical edge for the motion offsets, which only speak physical sides.
 */
export function getPhysicalSidebarSide(
  side: NonNullable<ISidebarProps['side']>,
  dir: IDirection.Kind,
): NonNullable<ISidebarProps['side']> {
  if (dir === 'ltr') return side
  return side === 'left' ? 'right' : 'left'
}

export const sidebarMenuButtonVariants = cva(
  'peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-start text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] duration-200 ease-(--gentleduck-motion-ease) hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-inset active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pe-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&_svg:not([class*=size-])]:size-4 [&_svg]:shrink-0',
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-8 text-sm',
        lg: 'h-12 text-sm group-data-[collapsible=icon]:p-0!',
        sm: 'h-7 text-xs',
      },
      variant: {
        default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        outline:
          'bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]',
      },
    },
  },
)

export const sidebarMenuHighlightStyle =
  'rounded-md bg-sidebar-accent opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

/** A button's own hover fill, given way to the menu's highlight, an open group's trigger included. */
export const sidebarMenuOwnHover = 'hover:bg-transparent data-open:hover:bg-transparent'
