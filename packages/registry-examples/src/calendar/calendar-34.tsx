'use client'

import type { Selection } from '@gentleduck/calendar'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar34() {
  const [stay, setStay] = React.useState<Selection.DateRange<Date> | null>(null)

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        className="rounded-md border shadow-sm"
        maxDays={7}
        minDays={3}
        mode="range"
        onSelect={setStay}
        selected={stay}
      />
      <p className="text-muted-foreground text-sm">A stay of three to seven days</p>
    </div>
  )
}
