'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@gentleduck/registry-ui/avatar'
import { HoverCardTrigger, MotionHoverCard, MotionHoverCardContent } from '@gentleduck/registry-ui/hover-card'
import { CalendarIcon } from 'lucide-react'

export default function HoverCard12() {
  return (
    <MotionHoverCard>
      <HoverCardTrigger href="#gentleduck" variant="link">
        @gentleduck
      </HoverCardTrigger>
      <MotionHoverCardContent className="w-80">
        <div className="flex gap-4">
          <Avatar>
            <AvatarImage alt="gentleduck" src="https://github.com/gentleeduck.png" />
            <AvatarFallback>GD</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h4 className="font-semibold text-sm">@gentleduck</h4>
            <p className="text-sm">Accessible React components and the primitives under them.</p>
            <div className="flex items-center gap-2 pt-2">
              <CalendarIcon aria-hidden="true" className="size-4 opacity-70" />
              <span className="text-muted-foreground text-xs">Joined December 2021</span>
            </div>
          </div>
        </div>
      </MotionHoverCardContent>
    </MotionHoverCard>
  )
}
