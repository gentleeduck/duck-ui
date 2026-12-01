'use client'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'
import { ChevronRight } from 'lucide-react'
import * as React from 'react'

const DAYS = [
  { end: 17, name: 'Monday', role: 'Front desk', start: 9 },
  { end: 16, name: 'Tuesday', role: 'Stockroom', start: 10 },
  { end: 12, name: 'Wednesday', role: 'Deliveries', start: 8 },
]

// The bar under each shift spans the opening hours, 6:00 to 22:00.
const OPENS = 6
const OPEN_HOURS = 16

const share = (hours: number) => `${(hours / OPEN_HOURS) * 100}%`

export default function Accordion7() {
  const [focused, setFocused] = React.useState<string | null>(null)
  const [change, setChange] = React.useState<string | null>(null)

  return (
    <div className="flex w-115 flex-col gap-4">
      <Accordion
        className="flex h-36 gap-2"
        defaultValue="Tuesday"
        loop={false}
        onFocusChange={setFocused}
        orientation="horizontal"
        type="single">
        {DAYS.map((day) => (
          // A fixed basis, so the card widens only as fast as its grow, never by the width of what it reveals.
          <AccordionItem
            className="flex basis-10 overflow-hidden rounded-lg border bg-card transition-[flex-grow] duration-300 ease-(--gentleduck-motion-ease) data-[state=open]:grow motion-reduce:transition-none"
            key={day.name}
            onOpenChange={(open) => setChange(`${day.name} ${open ? 'opened' : 'closed'}`)}
            value={day.name}>
            <AccordionTrigger
              className="h-full w-9.5 px-3 py-0 [writing-mode:vertical-rl] hover:bg-muted/50 hover:no-underline focus-visible:ring-inset"
              icon={<ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />}>
              {day.name}
            </AccordionTrigger>
            <AccordionContent className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 min-w-28 flex-1 whitespace-nowrap pe-3 pt-3 data-[state=closed]:animate-out data-[state=open]:animate-in">
              <p className="font-semibold text-3xl tabular-nums">{day.end - day.start}h</p>
              <p className="text-muted-foreground text-xs tabular-nums">
                {day.start}:00 to {day.end}:00
              </p>
              <div className="relative mt-4 h-1.5 rounded-full bg-muted">
                <div
                  className="absolute inset-y-0 rounded-full bg-primary"
                  style={{ insetInlineStart: share(day.start - OPENS), width: share(day.end - day.start) }}
                />
              </div>
              <p className="mt-2">{day.role}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-muted/50 px-3 py-2">
          <dt className="text-muted-foreground text-xs">Focused</dt>
          <dd className="font-medium">{focused ?? 'None'}</dd>
        </div>
        <div className="rounded-lg bg-muted/50 px-3 py-2">
          <dt className="text-muted-foreground text-xs">Last change</dt>
          <dd className="font-medium">{change ?? 'None'}</dd>
        </div>
      </dl>
    </div>
  )
}
