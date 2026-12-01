'use client'

import { Calendar } from '@gentleduck/registry-ui/calendar'
import * as React from 'react'

type Event = { color: string; title: string }

const EVENT_DAYS: [number, Event[]][] = [
  [
    15,
    [
      { color: '#3b82f6', title: 'Team standup' },
      { color: '#8b5cf6', title: 'Design review' },
    ],
  ],
  [
    18,
    [
      { color: '#f59e0b', title: 'Sprint planning' },
      { color: '#10b981', title: '1:1 with manager' },
    ],
  ],
  [20, [{ color: '#ef4444', title: 'Product launch' }]],
  [
    25,
    [
      { color: '#3b82f6', title: 'Team retrospective' },
      { color: '#8b5cf6', title: 'All-hands meeting' },
      { color: '#f59e0b', title: 'Stakeholder demo' },
    ],
  ],
]

function thisMonthsEvents() {
  const now = new Date()
  return new Map(
    EVENT_DAYS.map(([day, events]) => [new Date(now.getFullYear(), now.getMonth(), day).toDateString(), events]),
  )
}

export default function Calendar10() {
  const [events] = React.useState(thisMonthsEvents)
  const [selected, setSelected] = React.useState<Date | null>(new Date())
  const eventsOn = (date: Date) => events.get(date.toDateString()) ?? []
  const selectedEvents = selected ? eventsOn(selected) : []

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit @min-[30rem]:flex-row flex-col gap-6">
        <Calendar
          className="rounded-md border shadow-sm"
          mode="single"
          selected={selected}
          onSelect={setSelected}
          fixedWeeks
          showDropdowns
          renderDay={(day, children) => {
            const dots = eventsOn(day.date)
            if (dots.length === 0) return children
            return (
              <span className="flex flex-col items-center gap-0.5">
                {children}
                <span className="flex gap-0.5">
                  {dots.slice(0, 3).map((event) => (
                    <span key={event.title} className="size-1 rounded-full" style={{ backgroundColor: event.color }} />
                  ))}
                </span>
              </span>
            )
          }}
        />
        <div className="min-w-50 space-y-2">
          <h3 className="font-semibold text-sm">
            {selected?.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </h3>
          {selectedEvents.length > 0 ? (
            <ul className="space-y-1">
              {selectedEvents.map((event) => (
                <li key={event.title} className="flex items-center gap-2 text-sm">
                  <span className="size-2 rounded-full" style={{ backgroundColor: event.color }} />
                  {event.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No events</p>
          )}
        </div>
      </div>
    </div>
  )
}
