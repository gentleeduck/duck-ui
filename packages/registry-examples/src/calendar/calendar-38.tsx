'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'
import * as React from 'react'

export default function Calendar38() {
  const [date, setDate] = React.useState<Date | null>(new Date())
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="calendar-38-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="calendar-38-highlight">Sliding highlight</Label>
      </div>
      <Calendar
        className="rounded-md border shadow-sm"
        highlight={highlight}
        mode="single"
        onSelect={setDate}
        selected={date}
      />
    </div>
  )
}
