'use client'

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@gentleduck/registry-ui/command'
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from 'lucide-react'
import * as React from 'react'

export default function Command2() {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <p className="text-muted-foreground text-sm">
        Press <CommandShortcut keys="mod+j" onKeysPressed={() => setOpen(true)} variant="secondary" />
      </p>
      <CommandDialog onOpenChange={setOpen} open={open}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem>
              <Calendar aria-hidden="true" />
              <span>Calendar</span>
            </CommandItem>
            <CommandItem>
              <Smile aria-hidden="true" />
              <span>Search Emoji</span>
            </CommandItem>
            <CommandItem>
              <Calculator aria-hidden="true" />
              <span>Calculator</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem>
              <User aria-hidden="true" />
              <span>Profile</span>
              <CommandShortcut keys="mod+p" />
            </CommandItem>
            <CommandItem>
              <CreditCard aria-hidden="true" />
              <span>Billing</span>
              <CommandShortcut keys="mod+b" />
            </CommandItem>
            <CommandItem>
              <Settings aria-hidden="true" />
              <span>Settings</span>
              <CommandShortcut keys="mod+s" />
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
