'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@gentleduck/registry-ui/collapsible'
import { ChevronsUpDown } from 'lucide-react'

export default function Collapsible3() {
  return (
    <Collapsible className="w-80" defaultOpen>
      <div className="flex items-center justify-between">
        <p className="font-semibold text-sm">Release notes</p>
        <CollapsibleTrigger asChild>
          <Button size="sm" variant="ghost">
            <ChevronsUpDown aria-hidden="true" />
            <span className="sr-only">Toggle release notes</span>
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="space-y-1 text-muted-foreground text-sm">
        <p>Command takes a fuzzy filter and a result limit.</p>
        <p>Calendar pages every month it shows.</p>
      </CollapsibleContent>
    </Collapsible>
  )
}
