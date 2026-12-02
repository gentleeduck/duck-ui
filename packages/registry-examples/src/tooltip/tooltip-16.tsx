import { Button } from '@gentleduck/registry-ui/button'
import { MotionTooltip, MotionTooltipContent, TooltipProvider, TooltipTrigger } from '@gentleduck/registry-ui/tooltip'

export default function Tooltip16() {
  return (
    <TooltipProvider>
      <div className="flex gap-3">
        {[4, 12, 24].map((offset) => (
          <MotionTooltip key={offset}>
            <TooltipTrigger asChild>
              <Button variant="outline">{offset}px</Button>
            </TooltipTrigger>
            <MotionTooltipContent sideOffset={offset}>{offset}px from the trigger</MotionTooltipContent>
          </MotionTooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
