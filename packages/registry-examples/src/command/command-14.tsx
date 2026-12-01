'use client'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  MotionCommandItem,
} from '@gentleduck/registry-ui/command'
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from 'lucide-react'

export default function Command14() {
  return (
    <Command className="h-fit w-80 border">
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <MotionCommandItem index={0}>
            <Calendar aria-hidden="true" />
            <span>Calendar</span>
          </MotionCommandItem>
          <MotionCommandItem index={1}>
            <Smile aria-hidden="true" />
            <span>Search Emoji</span>
          </MotionCommandItem>
          <MotionCommandItem index={2} disabled>
            <Calculator aria-hidden="true" />
            <span>Calculator</span>
          </MotionCommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <MotionCommandItem index={3}>
            <User aria-hidden="true" />
            <span>Profile</span>
            <CommandShortcut keys="mod+p" />
          </MotionCommandItem>
          <MotionCommandItem index={4}>
            <CreditCard aria-hidden="true" />
            <span>Billing</span>
            <CommandShortcut keys="mod+b" />
          </MotionCommandItem>
          <MotionCommandItem index={5}>
            <Settings aria-hidden="true" />
            <span>Settings</span>
            <CommandShortcut keys="mod+s" />
          </MotionCommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
