'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Collapsible, CollapsibleContent, useCollapsible } from '@gentleduck/registry-ui/collapsible'

const CHANGES = [
  'The date picker opens in Safari again.',
  'A menu keeps its place when the page scrolls.',
  'A dialog hands focus back to what opened it.',
]

function ShowChanges() {
  const { open, contentId, onOpenChange } = useCollapsible()

  return (
    <Button
      aria-controls={contentId}
      aria-expanded={open}
      onClick={() => onOpenChange(!open)}
      size="sm"
      variant="outline">
      {open ? 'Hide changes' : 'Show changes'}
    </Button>
  )
}

export default function Collapsible5() {
  return (
    <Collapsible className="flex w-87.5 flex-col gap-3 rounded-md border p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium text-sm">Version 2.4.0</p>
        <ShowChanges />
      </div>
      <CollapsibleContent>
        <ul className="flex list-disc flex-col gap-1 ps-5 text-muted-foreground text-sm">
          {CHANGES.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
