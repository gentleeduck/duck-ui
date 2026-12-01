'use client'

import type { Selection } from '@gentleduck/calendar'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar36() {
  const [range, setRange] = React.useState<Selection.DateRange<Date> | null>({ from: new Date(), to: null })

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar className="rounded-md border shadow-sm" mode="range" onSelect={setRange} selected={range} />
      <p className="text-muted-foreground text-sm">
        {range?.to ? 'Press a day to start another range' : 'Point at a day, or move to one with the arrow keys'}
      </p>
    </div>
  )
}
