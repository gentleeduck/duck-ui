'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

const BOOKED_DAYS = [3, 4, 10, 11, 17, 24, 25]

function thisMonthsBooked() {
  const now = new Date()
  return BOOKED_DAYS.map((day) => new Date(now.getFullYear(), now.getMonth(), day))
}

export default function Calendar13() {
  const [booked] = React.useState(thisMonthsBooked)
  const [date, setDate] = React.useState<Date | null>(null)

  return (
    <Calendar
      className="rounded-md border shadow-sm"
      mode="single"
      selected={date}
      onSelect={setDate}
      unavailable={booked}
      showDropdowns={false}
      renderFooter={() => (
        <div className="flex items-center gap-4 px-0 pt-2 text-muted-foreground text-xs">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" />
            Available
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-muted-foreground/30" />
            <span className="line-through">Booked</span>
          </div>
        </div>
      )}
    />
  )
}
