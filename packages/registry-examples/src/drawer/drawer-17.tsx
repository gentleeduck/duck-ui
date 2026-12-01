'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'
import { Label } from '@gentleduck/registry-ui/label'
import { Textarea } from '@gentleduck/registry-ui/textarea'
import * as React from 'react'

export default function Drawer17() {
  const [note, setNote] = React.useState('')
  const [saved, setSaved] = React.useState('')

  return (
    <div className="grid justify-items-center gap-2">
      <Drawer autoFocus={false} onClose={() => setSaved(note.trim())}>
        <DrawerTrigger asChild>
          <Button variant="outline">Add a note</Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-sm">
            <DrawerHeader>
              <DrawerTitle>Quick note</DrawerTitle>
              <DrawerDescription>
                The keyboard stays down until you tap the field, and the note is saved however the drawer closes.
              </DrawerDescription>
            </DrawerHeader>
            <div className="grid gap-2 px-4 pb-4">
              <Label htmlFor="drawer-17-note">Note</Label>
              <Textarea
                id="drawer-17-note"
                onChange={(event) => setNote(event.target.value)}
                placeholder="Call the venue about the second projector."
                value={note}
              />
            </div>
          </div>
          <DrawerFooter className="px-0">
            <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
              <DrawerClose asChild>
                <Button>Done</Button>
              </DrawerClose>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <p className="max-w-75 truncate text-muted-foreground text-sm">{saved ? `Saved: ${saved}` : 'No note saved.'}</p>
    </div>
  )
}
