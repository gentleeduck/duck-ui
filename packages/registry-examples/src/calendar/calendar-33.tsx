'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

const FORMATS = [
  ['short', 'Short'],
  ['narrow', 'Narrow'],
] as const

export default function Calendar33() {
  const [format, setFormat] = React.useState<(typeof FORMATS)[number][0]>('narrow')

  return (
    <div className="flex flex-col items-center gap-3">
      <fieldset aria-label="Weekday names" className="flex gap-1 rounded-md bg-muted p-1">
        {FORMATS.map(([value, label]) => (
          <Button
            aria-pressed={value === format}
            key={value}
            onClick={() => setFormat(value)}
            size="sm"
            variant={value === format ? 'outline' : 'ghost'}>
            {label}
          </Button>
        ))}
      </fieldset>
      <Calendar className="rounded-md border shadow-sm" mode="single" weekdayFormat={format} />
    </div>
  )
}
