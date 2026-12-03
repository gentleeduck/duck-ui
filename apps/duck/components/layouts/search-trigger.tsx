import { Button } from '@gentleduck/registry-ui/button'
import { Command, Search } from 'lucide-react'
import type * as React from 'react'

/**
 * The header's search button. The header draws it inert until the command menu's chunk has loaded, then the
 * menu draws it live with its shortcut, so the bar keeps its shape through hydration.
 */
export function SearchTrigger({
  shortcut,
  ...props
}: React.ComponentProps<typeof Button> & { shortcut?: React.ReactNode }) {
  return (
    <Button
      aria-label="Search documentation"
      className="relative size-8 bg-muted/50 p-0 text-muted-foreground text-sm shadow-none md:w-40 md:px-3 lg:w-64 ltr:md:pr-2 rtl:md:pl-2 md:[&>div]:w-full md:[&>div]:justify-between"
      size="icon"
      variant="outline"
      {...props}>
      <Search aria-hidden="true" className="size-4 md:hidden" />
      <span className="hidden lg:inline-flex">Search documentation…</span>
      <span className="hidden md:inline-flex lg:hidden">Search...</span>
      {shortcut ?? (
        <kbd className="pointer-events-none ms-auto hidden select-none items-center gap-0.5 rounded-sm bg-secondary px-2 py-[.12rem] font-sans text-secondary-foreground text-sm tracking-widest md:flex [&_svg:not([class*=size-])]:size-3">
          <Command aria-hidden="true" className="size-3!" />
          <span className="text-md">K</span>
        </kbd>
      )}
    </Button>
  )
}
