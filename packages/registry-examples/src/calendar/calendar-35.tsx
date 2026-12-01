'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

const MAX_DAYS = 3

export default function Calendar35() {
  const [days, setDays] = React.useState<Date[]>([])

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        className="rounded-md border shadow-sm"
        maxDays={MAX_DAYS}
        mode="multi"
        onSelect={setDays}
        selected={days}
      />
      <p className="text-muted-foreground text-sm">
        {days.length} of {MAX_DAYS} days picked
      </p>
    </div>
  )
}
