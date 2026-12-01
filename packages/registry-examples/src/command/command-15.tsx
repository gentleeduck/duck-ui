'use client'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@gentleduck/registry-ui/command'
import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'
import { Calculator, Calendar, Settings, Smile, User } from 'lucide-react'
import * as React from 'react'

export default function Command15() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="command-15-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="command-15-highlight">Sliding highlight</Label>
      </div>
      <Command className="h-fit w-80 border">
        <CommandInput placeholder="Type a command or search…" />
        <CommandList highlight={highlight}>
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
          <CommandGroup heading="Settings">
            <CommandItem>
              <User aria-hidden="true" />
              <span>Profile</span>
            </CommandItem>
            <CommandItem>
              <Settings aria-hidden="true" />
              <span>Settings</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}
