'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar30() {
  const [date, setDate] = React.useState<Date | null>(null)
  const invalid = date === null
  const message = React.useId()

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        aria-describedby={message}
        className="rounded-md border shadow-sm"
        invalid={invalid}
        mode="single"
        onSelect={setDate}
        selected={date}
      />
      <p className={invalid ? 'text-destructive text-sm' : 'text-sm'} id={message} role={invalid ? 'alert' : undefined}>
        {invalid ? 'Pick a delivery date to continue.' : `Delivery on ${date.toLocaleDateString()}`}
      </p>
    </div>
  )
}
