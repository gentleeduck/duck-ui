'use client'

import type { Selection } from '@gentleduck/calendar'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

export default function Calendar15() {
  const [ranges, setRanges] = React.useState<Selection.DateRange<Date>[]>([])
  const picked = ranges.filter((range) => range.to !== null)

  return (
    <div className="space-y-4">
      <Calendar
        className="rounded-md border shadow-sm"
        mode="multi-range"
        selected={ranges}
        onSelect={setRanges}
        showDropdowns={false}
      />
      <div className="space-y-1 px-1">
        <p className="font-medium text-sm">
          {picked.length} {picked.length === 1 ? 'range' : 'ranges'} selected
        </p>
        {picked.map((range) => (
          <div key={range.from.getTime()} className="flex items-center gap-2 text-muted-foreground text-sm">
            <span>
              {range.from.toLocaleDateString()} - {range.to?.toLocaleDateString()}
            </span>
            <button
              type="button"
              className="text-destructive text-xs hover:underline"
              onClick={() => setRanges((current) => current.filter((other) => other !== range))}>
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
