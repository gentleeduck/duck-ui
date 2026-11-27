import { cva } from '@gentleduck/variants'

const contextMenuSurfaceStyle =
  'relative z-50 max-h-(--gentleduck-context-menu-content-available-height) origin-(--gentleduck-context-menu-content-transform-origin) overflow-y-auto overscroll-contain overflow-x-hidden rounded-md bg-popover p-1 text-popover-foreground'

export const contextMenuContentStyle = `${contextMenuSurfaceStyle} min-w-36 shadow-md ring-1 ring-foreground/10`

export const contextMenuSubContentStyle = `${contextMenuSurfaceStyle} min-w-32 border shadow-lg`

// One highlight slides under the items with the pointer and the keys, so an item changes only its text as it takes focus.
export const contextMenuHighlightStyle =
  'rounded-sm bg-accent opacity-0 transition-[opacity,transform,width,height,background-color] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none data-[variant=destructive]:bg-destructive/10'

export const contextMenuItemVariants = cva(
  'group/context-menu-item relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    defaultVariants: {
      variant: 'default',
    },
    variants: {
      variant: {
        default: 'focus:*:[svg]:text-accent-foreground',
        destructive: 'text-destructive focus:text-destructive *:[svg]:text-destructive',
      },
    },
  },
)

// With the highlight off, each item draws its own background as it takes focus.
export const contextMenuItemFocusVariants = cva('', {
  defaultVariants: {
    variant: 'default',
  },
  variants: {
    variant: {
      default: 'focus:bg-accent',
      destructive: 'focus:bg-destructive/10',
    },
  },
})
