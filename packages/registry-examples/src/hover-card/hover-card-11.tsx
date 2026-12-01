import { HoverCard, HoverCardContent, HoverCardTrigger } from '@gentleduck/registry-ui/hover-card'

export default function HoverCard11() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <HoverCard key={size}>
          <HoverCardTrigger href="#duck" size={size}>
            @duck ({size})
          </HoverCardTrigger>
          <HoverCardContent className="w-60 text-sm">
            The trigger takes the button sizes: sm, default and lg.
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  )
}
