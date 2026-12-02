import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@gentleduck/registry-ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@gentleduck/registry-ui/input-group'
import { ChevronDownIcon, MoreHorizontal } from 'lucide-react'
import * as React from 'react'

const SCOPES = ['All Packages', 'UI Components', 'Primitives'] as const

export default function InputGroup9() {
  const [scope, setScope] = React.useState<string>(SCOPES[0])

  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupInput aria-label="Commit message" placeholder="Enter commit message" />
        <InputGroupAddon align="inline-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton aria-label="More" size="icon-xs" variant="ghost">
                <MoreHorizontal aria-hidden="true" />
              </InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="end">
              <DropdownMenuItem>Amend last commit</DropdownMenuItem>
              <DropdownMenuItem>Sign commit</DropdownMenuItem>
              <DropdownMenuItem>View history</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup className="[--radius:1rem]">
        <InputGroupInput aria-label="Find components" placeholder="Find components…" />
        <InputGroupAddon align="inline-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton aria-label={`Scope: ${scope}`} className="!pe-1.5 text-xs" variant="ghost">
                {scope} <ChevronDownIcon aria-hidden="true" className="size-3" />
              </InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="end" className="[--radius:0.95rem]">
              <DropdownMenuRadioGroup onValueChange={setScope} value={scope}>
                {SCOPES.map((option) => (
                  <DropdownMenuRadioItem key={option} value={option}>
                    {option}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
