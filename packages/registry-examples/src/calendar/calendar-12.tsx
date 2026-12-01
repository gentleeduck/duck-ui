'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import { Popover, PopoverAnchor, PopoverContent } from '@gentleduck/registry-ui/popover'
import * as React from 'react'

type Event = { color: string; time: string; title: string }

const EVENT_DAYS: [number, Event[]][] = [
  [
    5,
    [
      { color: '#3b82f6', time: '9:00 AM', title: 'Team standup' },
      { color: '#a855f7', time: '2:00 PM', title: 'Design review' },
    ],
  ],
  [12, [{ color: '#f59e0b', time: '10:00 AM', title: 'Sprint planning' }]],
  [
    18,
    [
      { color: '#22c55e', time: '11:00 AM', title: '1:1 with manager' },
      { color: '#ef4444', time: '3:00 PM', title: 'Product demo' },
      { color: '#ec4899', time: '7:00 PM', title: 'Team dinner' },
    ],
  ],
  [25, [{ color: '#f97316', time: '9:00 AM', title: 'Release day' }]],
]

function thisMonthsEvents() {
  const now = new Date()
  return new Map(
    EVENT_DAYS.map(([day, events]) => [new Date(now.getFullYear(), now.getMonth(), day).toDateString(), events]),
  )
}

export default function Calendar12() {
  const [events] = React.useState(thisMonthsEvents)
  const [selected, setSelected] = React.useState<Date | null>(null)
  const [open, setOpen] = React.useState(false)
  const day = React.useRef<HTMLElement | null>(null)
  const eventsOn = (date: Date) => events.get(date.toDateString()) ?? []

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverAnchor virtualRef={day} />
      <div
        onClickCapture={(event) => {
          if (event.target instanceof Element) day.current = event.target.closest<HTMLElement>('[data-day]')
        }}>
        <Calendar
          className="rounded-md border shadow-sm"
          mode="single"
          onSelect={(date) => {
            setSelected(date)
            setOpen(date !== null && eventsOn(date).length > 0)
          }}
          renderDay={(date, children) => {
            const dots = eventsOn(date.date)
            if (dots.length === 0) return children
            return (
              <span className="flex flex-col items-center gap-0.5">
                {children}
                <span className="flex gap-0.5">
                  {dots.map((event) => (
                    <span className="size-1 rounded-full" key={event.title} style={{ backgroundColor: event.color }} />
                  ))}
                </span>
              </span>
            )
          }}
          selected={selected}
          showDropdowns={false}
        />
      </div>
      <PopoverContent
        className="w-auto p-3"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          day.current?.focus()
        }}
        side="bottom">
        {selected ? (
          <>
            <p className="mb-2 font-medium text-sm">
              {selected.toLocaleDateString('en-US', { day: 'numeric', month: 'long', weekday: 'long' })}
            </p>
            <ul className="space-y-1.5">
              {eventsOn(selected).map((event) => (
                <li className="flex items-center gap-2 whitespace-nowrap text-sm" key={event.title}>
                  <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: event.color }} />
                  <span className="font-medium">{event.title}</span>
                  <span className="text-muted-foreground">{event.time}</span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
