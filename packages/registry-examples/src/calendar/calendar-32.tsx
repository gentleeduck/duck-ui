'use client'

import { MotionCalendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar32() {
  const [date, setDate] = React.useState<Date | null>(new Date())
  const [dismissed, setDismissed] = React.useState(0)

  return (
    <div className="flex flex-col items-center gap-2">
      <MotionCalendar
        className="rounded-md border shadow-sm"
        invalid={date !== null && date.getDay() === 0}
        mode="single"
        onDismiss={() => setDismissed((count) => count + 1)}
        onSelect={setDate}
        selected={date}
      />
      <p className="text-muted-foreground text-sm">
        Sundays are marked invalid. Escape pressed {dismissed} {dismissed === 1 ? 'time' : 'times'}.
      </p>
    </div>
  )
}
