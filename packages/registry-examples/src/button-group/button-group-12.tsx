'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup } from '@gentleduck/registry-ui/button-group'
import { Label } from '@gentleduck/registry-ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@gentleduck/registry-ui/popover'
import { Separator } from '@gentleduck/registry-ui/separator'
import { Textarea } from '@gentleduck/registry-ui/textarea'
import { BotIcon, ChevronDownIcon } from 'lucide-react'

export default function ButtonGroup12() {
  return (
    <ButtonGroup>
      <Button variant="outline">
        <BotIcon aria-hidden="true" />
        Copilot
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button aria-label="Agent tasks" size="icon" variant="outline">
            <ChevronDownIcon aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 rounded-xl p-0" side="bottom">
          <p className="px-4 py-3 font-medium text-sm">Agent tasks</p>
          <Separator />
          <div className="grid gap-2 p-4 text-sm">
            <Label htmlFor="copilot-task">Start a new task with Copilot</Label>
            <Textarea className="resize-none" id="copilot-task" placeholder="Describe your task in natural language." />
            <p className="text-muted-foreground">
              Copilot works in the background and opens a pull request for your review.
            </p>
          </div>
        </PopoverContent>
      </Popover>
    </ButtonGroup>
  )
}
