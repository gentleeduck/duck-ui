'use client'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'
import { Badge } from '@gentleduck/registry-ui/badge'
import * as React from 'react'

const SECTIONS = [
  { body: 'Three to five working days, tracked from the day it leaves us.', label: 'Shipping', value: 'shipping' },
  { body: 'Free within thirty days, in the box it came in.', label: 'Returns', value: 'returns' },
  { body: 'Wrapped in recycled paper with a handwritten card.', label: 'Gift wrapping', soldOut: true, value: 'gift' },
]

export default function Accordion6() {
  const [open, setOpen] = React.useState('shipping')
  return (
    <div className="flex w-87.5 flex-col gap-2">
      <p className="flex justify-between text-sm">
        <span className="text-muted-foreground">Open section</span>
        <span className="font-medium">{SECTIONS.find((section) => section.value === open)?.label ?? 'None'}</span>
      </p>
      <Accordion onValueChange={setOpen} type="single" value={open}>
        {SECTIONS.map((section) => (
          <AccordionItem disabled={section.soldOut} key={section.value} value={section.value}>
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                {section.label}
                {section.soldOut && <Badge variant="secondary">Sold out</Badge>}
              </span>
            </AccordionTrigger>
            <AccordionContent>{section.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
