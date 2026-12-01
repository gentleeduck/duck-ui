'use client'

import type { Selection } from '@gentleduck/calendar'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar20() {
  const [range, setRange] = React.useState<Selection.DateRange<Date> | null>(null)

  return (
    <div className="@container flex w-full justify-center">
      <Calendar
        className="rounded-md border shadow-sm"
        mode="range"
        numberOfMonths={2}
        pageBehavior="visible"
        buttonVariant="outline"
        selected={range}
        onSelect={setRange}
      />
    </div>
  )
}
