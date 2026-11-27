import { cva } from '@gentleduck/variants'

// The arrow outlines its curve in --dropdown-menu-border-color, so every content defines it.
export const dropdownMenuContentStyle =
  'relative z-50 flex max-h-(--gentleduck-dropdown-menu-content-available-height) min-w-32 origin-(--gentleduck-dropdown-menu-content-transform-origin) flex-col rounded-md border border-(--dropdown-menu-border-color) bg-popover text-popover-foreground shadow-md [--dropdown-menu-border-color:color-mix(in_oklab,var(--foreground)_10%,transparent)]'

// Overflow on the content itself would clip the arrow, so the items scroll in a wrapper that shrinks to whatever
// height the content is held to.
export const dropdownMenuScrollStyle = 'relative min-h-0 overflow-y-auto overscroll-contain overflow-x-hidden p-1'

export const dropdownMenuSubContentStyle =
  'relative z-50 flex max-h-(--gentleduck-dropdown-menu-content-available-height) min-w-24 origin-(--gentleduck-dropdown-menu-content-transform-origin) flex-col rounded-md bg-popover text-popover-foreground shadow-lg ring-1 ring-(--dropdown-menu-border-color) [--dropdown-menu-border-color:color-mix(in_oklab,var(--foreground)_10%,transparent)]'

// One highlight slides under the items with the pointer and the keys, so an item changes only its text as it takes focus.
export const dropdownMenuHighlightStyle =
  'rounded-sm bg-accent opacity-0 transition-[opacity,transform,width,height,background-color] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none data-[variant=destructive]:bg-destructive/10'

export const dropdownMenuItemVariants = cva(
  'group/dropdown-menu-item relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors focus:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    defaultVariants: {
      variant: 'default',
    },
    variants: {
      variant: {
        default: 'focus:**:text-accent-foreground',
        destructive: 'text-destructive focus:text-destructive *:[svg]:text-destructive',
      },
    },
  },
)

// With the highlight off, each item draws its own background as it takes focus.
export const dropdownMenuItemFocusVariants = cva('', {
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
