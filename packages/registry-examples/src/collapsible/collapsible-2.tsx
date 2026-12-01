'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@gentleduck/registry-ui/collapsible'
import { ChevronsUpDown } from 'lucide-react'

export default function Collapsible2() {
  return (
    <Collapsible className="w-72">
      <div className="flex items-center justify-between gap-4">
        <p className="font-semibold text-sm">3 dependencies</p>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="data-[open=true]:bg-accent data-[open=true]:text-accent-foreground">
            <ChevronsUpDown aria-hidden="true" />
            <span className="sr-only">Show or hide dependencies</span>
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-4 py-2 font-mono text-sm">@gentleduck/primitives</div>
      <CollapsibleContent className="flex flex-col gap-2">
        <div className="rounded-md border px-4 py-2 font-mono text-sm">@gentleduck/variants</div>
        <div className="rounded-md border px-4 py-2 font-mono text-sm">@gentleduck/libs</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
