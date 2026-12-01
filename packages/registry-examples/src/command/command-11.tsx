'use client'

import { useCommandItemContext } from '@gentleduck/primitives/command'
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@gentleduck/registry-ui/command'
import type * as React from 'react'

function Label({ children }: { children: React.ReactNode }) {
  const { onItemTextChange, textId } = useCommandItemContext('Label', undefined)
  return (
    <span id={textId} ref={onItemTextChange}>
      {children}
    </span>
  )
}

export default function Command11() {
  return (
    <Command className="h-fit w-80 border">
      <CommandInput placeholder="Search labels, not keys…" />
      <CommandList>
        <CommandEmpty>No shortcut found.</CommandEmpty>
        <CommandItem>
          <Label>Copy</Label>
          <CommandShortcut keys="mod+c" />
        </CommandItem>
        <CommandItem>
          <Label>Paste</Label>
          <CommandShortcut keys="mod+v" />
        </CommandItem>
      </CommandList>
    </Command>
  )
}
