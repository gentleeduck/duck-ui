'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Calendar } from '@gentleduck/registry-ui/calendar'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Label } from '@gentleduck/registry-ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@gentleduck/registry-ui/popover'
import { ChevronDownIcon } from 'lucide-react'
import * as React from 'react'

export default function DatePicker7() {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date | undefined>(undefined)

  return (
    <DirectionProvider dir="rtl">
      <div className="flex flex-col gap-3">
        <Label className="px-1" htmlFor="date-picker-7-date">
          تاريخ الميلاد
        </Label>
        <Popover onOpenChange={setOpen} open={open}>
          <PopoverTrigger asChild>
            <Button className="w-48 justify-between font-normal" id="date-picker-7-date" variant="outline">
              {date ? date.toLocaleDateString('ar-SA-u-nu-arab') : 'اختر التاريخ'}
              <ChevronDownIcon aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-auto p-0">
            <Calendar
              locale="ar-SA"
              mode="single"
              onSelect={(date) => {
                if (date) setDate(date)
                requestAnimationFrame(() => setOpen(false))
              }}
              selected={date}
              showDropdowns={false}
            />
          </PopoverContent>
        </Popover>
      </div>
    </DirectionProvider>
  )
}
