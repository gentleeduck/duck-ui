const menubarSurfaceStyle =
  'relative z-50 max-h-(--gentleduck-menubar-content-available-height) origin-(--gentleduck-menubar-content-transform-origin) overflow-y-auto overscroll-contain overflow-x-hidden rounded-md bg-popover p-1 text-popover-foreground ring-1 ring-foreground/10'

export const menubarContentStyle = `${menubarSurfaceStyle} min-w-36 shadow-md`

export const menubarSubContentStyle = `${menubarSurfaceStyle} min-w-32 shadow-lg`

// One highlight slides under the items with the pointer and the keys, so an item changes only its text as it takes focus.
export const menubarHighlightStyle =
  'rounded-sm bg-accent opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

// With the highlight off, each item draws its own background as it takes focus.
export const menubarItemFocusStyle = 'focus:bg-accent'

// With the bar's highlight off, each trigger draws its own background on hover, on focus and while its menu is open.
export const menubarTriggerFocusStyle = 'not-data-disabled:hover:bg-accent focus:bg-accent data-[state=open]:bg-accent'
