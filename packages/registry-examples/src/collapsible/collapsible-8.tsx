'use client'

import { Collapsible, CollapsibleTrigger, MotionCollapsibleContent } from '@gentleduck/registry-ui/collapsible'
import { ChevronsUpDown } from 'lucide-react'
import * as React from 'react'

export default function Collapsible8() {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <Collapsible className="w-87.5" onOpenChange={setIsOpen} open={isOpen}>
      <div className="flex items-center justify-between gap-4 px-4">
        <p className="font-semibold text-sm">@peduarte starred 3 repositories</p>
        <CollapsibleTrigger size="icon">
          <ChevronsUpDown aria-hidden="true" />
          <span className="sr-only">Show or hide repositories</span>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-4 py-2 font-mono text-sm">@gentleduck/primitives</div>
      <MotionCollapsibleContent className="flex flex-col gap-2">
        <div className="rounded-md border px-4 py-2 font-mono text-sm">@gentleduck/variants</div>
        <div className="rounded-md border px-4 py-2 font-mono text-sm">@stitches/react</div>
      </MotionCollapsibleContent>
    </Collapsible>
  )
}
