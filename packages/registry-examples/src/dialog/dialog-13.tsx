'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@gentleduck/registry-ui/dialog'
import * as React from 'react'

export default function Dialog13() {
  const [shown, setShown] = React.useState(0)
  const show = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button onClick={() => setShown((count) => count + 1)} ref={show} variant="outline">
        Show what is new
      </Button>
      {shown > 0 ? (
        <Dialog defaultOpen key={shown}>
          <DialogContent finalFocus={show}>
            <DialogHeader>
              <DialogTitle>What is new</DialogTitle>
              <DialogDescription>
                defaultOpen opens the dialog as it mounts, with no trigger of its own.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button>Got it</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}
