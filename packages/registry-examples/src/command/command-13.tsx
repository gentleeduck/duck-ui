'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@gentleduck/registry-ui/command'
import * as React from 'react'

export default function Command13() {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline">
        Jump to a project
      </Button>
      <CommandDialog
        contentClassName="max-w-md"
        description="Search your projects by name"
        onOpenChange={setOpen}
        open={open}
        title="Projects">
        <CommandInput placeholder="Search projects…" />
        <CommandList>
          <CommandEmpty>No project found.</CommandEmpty>
          <CommandGroup heading="Recent">
            <CommandItem>Marketing site</CommandItem>
            <CommandItem>Mobile app</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
