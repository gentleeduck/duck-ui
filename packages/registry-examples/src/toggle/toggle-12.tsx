'use client'

import { MotionToggle } from '@gentleduck/registry-ui/toggle'
import { AlignLeft, Bold, Italic, Star, Underline } from 'lucide-react'

export default function Toggle12() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <MotionToggle aria-label="Toggle bold" variant="outline">
        <Bold aria-hidden="true" />
      </MotionToggle>
      <MotionToggle aria-label="Toggle italic" variant="outline">
        <Italic aria-hidden="true" />
        Italic
      </MotionToggle>
      <MotionToggle aria-label="Toggle underline" variant="outline">
        <Underline aria-hidden="true" />
        Underline
      </MotionToggle>
      <MotionToggle aria-label="Toggle align" variant="outline" size="lg">
        <AlignLeft aria-hidden="true" />
        Align Left
      </MotionToggle>
      <MotionToggle aria-label="Toggle favorite" variant="outline" size="sm">
        <Star aria-hidden="true" />
      </MotionToggle>
    </div>
  )
}
