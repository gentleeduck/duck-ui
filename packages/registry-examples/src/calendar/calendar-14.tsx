'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

const BOOKED_IN_DAYS = [3, 4, 5, 10, 11]

function soonBooked() {
  const now = new Date()
  return BOOKED_IN_DAYS.map((days) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days).toDateString())
}

export default function Calendar14() {
  const [booked] = React.useState(soonBooked)
  const [today] = React.useState(() => new Date())
  const [selected, setSelected] = React.useState<Date | null>(null)

  return (
    <div className="space-y-4">
      <Calendar
        className="rounded-md border shadow-sm"
        mode="single"
        selected={selected}
        onSelect={setSelected}
        disabled={(date) => booked.includes(date.toDateString())}
        fromDate={today}
        fixedWeeks
      />
      {selected ? (
        <div className="rounded-md border bg-muted/50 p-3 text-sm">
          <p className="font-medium">Booking confirmed</p>
          <p className="text-muted-foreground">
            {selected.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">Select an available date to book</p>
      )}
    </div>
  )
}
