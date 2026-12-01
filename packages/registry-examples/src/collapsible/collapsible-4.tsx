'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@gentleduck/registry-ui/collapsible'
import { Label } from '@gentleduck/registry-ui/label'
import * as React from 'react'

export default function Collapsible4() {
  const [unlocked, setUnlocked] = React.useState(false)

  return (
    <div className="flex w-87.5 flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox checked={unlocked} id="collapsible-4-read" onCheckedChange={(next) => setUnlocked(next === true)} />
        <Label htmlFor="collapsible-4-read">I have read the warning</Label>
      </div>
      <Collapsible>
        <CollapsibleTrigger
          asChild
          onClick={(event) => {
            if (!unlocked) event.preventDefault()
          }}>
          <Button variant="outline">Advanced settings</Button>
        </CollapsibleTrigger>
        <CollapsibleContent forceMount>
          <p className="mt-3 rounded-md border p-3 text-sm">
            Kept in the page while closed, so a form inside still sends its fields.
          </p>
        </CollapsibleContent>
      </Collapsible>
      {unlocked ? null : <p className="text-muted-foreground text-sm">Tick the box to open the settings.</p>}
    </div>
  )
}
