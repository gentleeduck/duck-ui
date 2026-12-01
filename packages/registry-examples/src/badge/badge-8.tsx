import { Badge } from '@gentleduck/registry-ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@gentleduck/registry-ui/tooltip'
import { BadgeCheckIcon } from 'lucide-react'

export default function Badge8() {
  return (
    <div className="flex items-center gap-4">
      <Badge variant="secondary">
        <BadgeCheckIcon aria-hidden="true" />
        Verified
      </Badge>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge asChild size="icon" variant="secondary">
              <button aria-label="Verified" type="button">
                <BadgeCheckIcon aria-hidden="true" />
              </button>
            </Badge>
          </TooltipTrigger>
          <TooltipContent>Verified account</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}
