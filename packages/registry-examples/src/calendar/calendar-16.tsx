'use client'

import type { Selection } from '@gentleduck/calendar'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import { XIcon } from 'lucide-react'
import * as React from 'react'

type Picked = { from: Date; to: Date }

const short = (date: Date) => date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
const length = (range: Picked) => Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000) + 1
const label = (range: Picked) => (length(range) === 1 ? short(range.from) : `${short(range.from)} - ${short(range.to)}`)

export default function Calendar16() {
  const [ranges, setRanges] = React.useState<Selection.DateRange<Date>[]>([])
  const picked = ranges.filter((range): range is Picked => range.to !== null)
  const days = picked.reduce((total, range) => total + length(range), 0)

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit @min-[28rem]:flex-row flex-col rounded-md border shadow-sm">
        <Calendar
          className="shrink-0"
          mode="multi-range"
          onSelect={setRanges}
          selected={ranges}
          showDropdowns={false}
        />
        <div className="flex max-h-85 min-w-45 flex-col gap-2 @min-[28rem]:border-s border-t @min-[28rem]:border-t-0 p-3 contain-inline-size">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">{days ? `${days} day${days === 1 ? '' : 's'}` : 'No selection'}</h3>
            {ranges.length > 0 && (
              <button
                className="text-muted-foreground text-xs hover:text-foreground"
                onClick={() => setRanges([])}
                type="button">
                Clear
              </button>
            )}
          </div>

          {picked.length > 0 && (
            <ul className="max-h-45.5 space-y-1.5 overflow-y-auto">
              {picked.map((range) => (
                <li
                  className="flex items-center justify-between rounded-md border bg-muted/50 px-2.5 py-1.5"
                  key={range.from.getTime()}>
                  <div>
                    <p className="font-medium text-xs">{label(range)}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {length(range)} day{length(range) === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    aria-label={`Remove ${label(range)}`}
                    className="rounded-sm p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    onClick={() => setRanges((current) => current.filter((other) => other !== range))}
                    type="button">
                    <XIcon aria-hidden="true" className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-auto text-[11px] text-muted-foreground leading-tight">
            Click two days for a range, or a day beside one to join it on. Click a range's end to move it, or both its
            ends to clear it. <kbd className="rounded border bg-muted px-1 py-0.5 font-mono text-[10px]">Shift</kbd>{' '}
            click adds or takes out one day.
          </p>
        </div>
      </div>
    </div>
  )
}
