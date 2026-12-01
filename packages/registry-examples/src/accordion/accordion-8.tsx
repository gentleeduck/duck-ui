'use client'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'
import * as React from 'react'

const REPORTS = [
  { figure: '$12,480', name: 'Sales', note: 'This week, up 8%' },
  { figure: '8,312', name: 'Traffic', note: 'Visits this week' },
]

function Report({ figure, note }: { figure: string; note: string }) {
  const [builtAt] = React.useState(() => new Date().toLocaleTimeString())
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="font-semibold text-2xl tabular-nums">{figure}</p>
        <p className="text-muted-foreground text-sm">{note}</p>
      </div>
      <p className="text-muted-foreground text-xs tabular-nums">Built {builtAt}</p>
    </div>
  )
}

export default function Accordion8() {
  return (
    <Accordion className="w-87.5" renderOnce type="single">
      {REPORTS.map((report) => (
        <AccordionItem key={report.name} value={report.name}>
          <AccordionTrigger>{report.name}</AccordionTrigger>
          <AccordionContent>
            <Report figure={report.figure} note={report.note} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
