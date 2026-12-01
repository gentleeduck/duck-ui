'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { HoverCardTrigger, MotionHoverCard, MotionHoverCardContent } from '@gentleduck/registry-ui/hover-card'
import * as React from 'react'

export default function HoverCard13() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex items-center gap-3">
      <MotionHoverCard onOpenChange={setOpen} open={open}>
        <HoverCardTrigger href="#gentleduck">@gentleduck</HoverCardTrigger>
        <MotionHoverCardContent className="w-64 text-sm">
          Opened from the button as well as by hovering.
        </MotionHoverCardContent>
      </MotionHoverCard>
      <Button onClick={() => setOpen((value) => !value)} variant="ghost">
        {open ? 'Hide card' : 'Show card'}
      </Button>
    </div>
  )
}
