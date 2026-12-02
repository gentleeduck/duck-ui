'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@gentleduck/registry-ui/sheet'
import * as React from 'react'

export default function Sheet13() {
  const [shown, setShown] = React.useState(0)
  const show = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button onClick={() => setShown((count) => count + 1)} ref={show} variant="outline">
        Show the filters
      </Button>
      {shown > 0 && (
        <Sheet defaultOpen key={shown}>
          <SheetContent finalFocus={show}>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>defaultOpen opens the sheet as it mounts, with no trigger of its own.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}
