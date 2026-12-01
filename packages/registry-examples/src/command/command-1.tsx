'use client'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@gentleduck/registry-ui/command'
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from 'lucide-react'

export default function Command1() {
  return (
    <Command className="h-fit w-80 border">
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
          <CommandItem disabled>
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
    </Command>
  )
}
