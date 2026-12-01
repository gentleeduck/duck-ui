import { Avatar, AvatarFallback, AvatarImage } from '@gentleduck/registry-ui/avatar'
import { HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger } from '@gentleduck/registry-ui/hover-card'
import { CalendarIcon } from 'lucide-react'

export default function HoverCard3() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#gentleduck" variant="link">
        @gentleduck
      </HoverCardTrigger>
      <HoverCardContent className="w-80" arrowPadding={8} side="bottom">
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
        <HoverCardArrow />
      </HoverCardContent>
    </HoverCard>
  )
}
