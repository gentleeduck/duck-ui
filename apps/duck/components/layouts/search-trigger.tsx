import { Button } from '@gentleduck/registry-ui/button'
import { Command, Search } from 'lucide-react'
import type * as React from 'react'

export function SearchTrigger(props: React.ComponentProps<typeof Button>) {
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
      <kbd
        className="pointer-events-none ms-auto hidden h-5 select-none items-center gap-0.5 rounded-sm bg-secondary font-[family-name:system-ui,sans-serif] font-normal text-muted-foreground text-xs tracking-widest md:flex [&_svg:not([class*=size-])]:size-3"
        translate="no">
        <Command aria-hidden="true" className="size-3!" />
        <span className="text-md">K</span>
      </kbd>
    </Button>
  )
}
