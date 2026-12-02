'use client'

import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@gentleduck/registry-ui/toggle-group'
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react'
import * as React from 'react'

export default function ToggleGroup15() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="toggle-group-15-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="toggle-group-15-highlight">Sliding highlight</Label>
      </div>
      <ToggleGroup
        aria-label="Text alignment"
        defaultValue="start"
        highlight={highlight}
        type="single"
        variant="outline">
        <ToggleGroupItem aria-label="Align start" value="start">
          <AlignLeft aria-hidden="true" className="rtl:-scale-x-100" />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Align center" value="center">
          <AlignCenter aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Align end" value="end">
          <AlignRight aria-hidden="true" className="rtl:-scale-x-100" />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
