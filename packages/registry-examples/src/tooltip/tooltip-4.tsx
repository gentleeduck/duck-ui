import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@gentleduck/registry-ui/tooltip'
import { Bold } from 'lucide-react'

export default function Tooltip4() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild disableCloseOnClick>
          <Toggle aria-label="Toggle bold">
            <Bold aria-hidden="true" className="h-4 w-4" />
          </Toggle>
        </TooltipTrigger>

        <TooltipContent>
          <p>Toggle bold</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
