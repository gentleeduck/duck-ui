'use client'

import { Label } from '@gentleduck/registry-ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import { Switch } from '@gentleduck/registry-ui/switch'
import * as React from 'react'

export default function Select30() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="select-30-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="select-30-highlight">Sliding highlight</Label>
      </div>
      <Select defaultValue="banana">
        <SelectTrigger aria-label="Fruit" className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent highlight={highlight}>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="blueberry">Blueberry</SelectItem>
          <SelectItem value="grapes">Grapes</SelectItem>
          <SelectItem value="pineapple">Pineapple</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
