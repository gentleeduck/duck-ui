'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

const LOCALES = [
  ['en-US', 'English'],
  ['ar-EG', 'Arabic'],
  ['he-IL', 'Hebrew'],
] as const

export default function Calendar29() {
  const [locale, setLocale] = React.useState<(typeof LOCALES)[number][0]>('ar-EG')
  const [date, setDate] = React.useState<Date | null>(new Date())

  return (
    <div className="flex flex-col items-center gap-3">
      <fieldset aria-label="Locale" className="flex gap-1 rounded-md bg-muted p-1">
        {LOCALES.map(([value, label]) => (
          <Button
            aria-pressed={value === locale}
            key={value}
            onClick={() => setLocale(value)}
            size="sm"
            variant={value === locale ? 'outline' : 'ghost'}>
            {label}
          </Button>
        ))}
      </fieldset>
      <Calendar
        className="rounded-md border shadow-sm"
        locale={locale}
        mode="single"
        onSelect={setDate}
        selected={date}
      />
    </div>
  )
}
