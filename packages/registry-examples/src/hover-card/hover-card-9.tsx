'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@gentleduck/registry-ui/hover-card'
import * as React from 'react'

function Counter() {
  const [count, setCount] = React.useState(0)
  return (
    <Button className="h-auto p-0" onClick={() => setCount((value) => value + 1)} variant="link">
      Liked {count} times
    </Button>
  )
}

export default function HoverCard9() {
  return (
    <HoverCard openDelay={150}>
      <HoverCardTrigger href="#likes" variant="outline">
        Hover me
      </HoverCardTrigger>
      <HoverCardContent
        className="w-56 text-sm data-[state=closed]:invisible data-[state=closed]:fill-mode-forwards data-[state=closed]:[transition:visibility_0s_var(--tw-animation-duration)]"
        forceMount>
        <Counter />
        <p className="text-muted-foreground text-xs">The count survives closing, since forceMount keeps it mounted.</p>
      </HoverCardContent>
    </HoverCard>
  )
}
