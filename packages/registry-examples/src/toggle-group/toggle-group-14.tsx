'use client'

import { MotionToggleGroup, MotionToggleGroupItem } from '@gentleduck/registry-ui/toggle-group'
import { Bold, Italic, Underline } from 'lucide-react'

export default function ToggleGroup14() {
  return (
    <MotionToggleGroup aria-label="Text style" type="single">
      <MotionToggleGroupItem aria-label="Toggle bold" value="bold">
        <Bold aria-hidden="true" className="h-4 w-4" />
      </MotionToggleGroupItem>
      <MotionToggleGroupItem aria-label="Toggle italic" value="italic">
        <Italic aria-hidden="true" className="h-4 w-4" />
      </MotionToggleGroupItem>
      <MotionToggleGroupItem aria-label="Toggle underline" value="underline">
        <Underline aria-hidden="true" className="h-4 w-4" />
      </MotionToggleGroupItem>
    </MotionToggleGroup>
  )
}
