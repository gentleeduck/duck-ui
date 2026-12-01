'use client'

import type { Selection } from '@gentleduck/calendar'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

const BOOKED_DAYS = [9, 10, 20]

function thisMonthsBooked() {
  const now = new Date()
  return BOOKED_DAYS.map((day) => new Date(now.getFullYear(), now.getMonth(), day))
}

export default function Calendar37() {
  const [booked] = React.useState(thisMonthsBooked)
  const [stay, setStay] = React.useState<Selection.DateRange<Date> | null>(null)

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        className="rounded-md border shadow-sm"
        mode="range"
        onSelect={setStay}
        selected={stay}
        showDropdowns={false}
        unavailable={booked}
      />
      <p className="text-muted-foreground text-sm">The 9th, 10th and 20th are booked</p>
    </div>
  )
}
