'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar11() {
  const [date, setDate] = React.useState<Date | null>(new Date())

  return (
    <div className="@container flex w-full justify-center">
      <Calendar
        className="rounded-md border shadow-sm @min-[24rem]:[--gentleduck-calendar-cell:--spacing(12)] [--gentleduck-calendar-cell:--spacing(10)]"
        mode="single"
        selected={date}
        onSelect={setDate}
        fixedWeeks
        showDropdowns={false}
      />
    </div>
  )
}
