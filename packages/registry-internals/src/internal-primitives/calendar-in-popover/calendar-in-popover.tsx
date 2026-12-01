'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as Popover from '@gentleduck/primitives/popover'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })

export default function CalendarInPopoverExample() {
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState<Date | null>(null)
  const content = React.useRef<HTMLDivElement>(null)

  return (
    <Popover.Root onOpenChange={setOpen} open={open}>
      <Popover.Trigger className={styles.dateButton}>
        <span aria-hidden="true" className={styles.dateIcon} />
        {picked ? format.format(picked) : <span className={styles.placeholder}>Pick a date</span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          aria-label="Calendar"
          className={styles.popover}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            content.current?.querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]')?.focus()
          }}
          ref={content}
          sideOffset={4}>
          <Calendar.Root
            adapter={adapter}
            className={styles.calendar}
            defaultMonth={picked ?? new Date(2026, 2, 1)}
            locale={{ locale: 'en-US' }}
            mode="single"
            onSelect={(value) => {
              setPicked(value instanceof Date ? value : null)
              setOpen(false)
            }}
            selected={picked}>
            <Calendar.Nav className={styles.nav}>
              <Calendar.PrevButton className={styles.navButton} />
              <Calendar.Header className={styles.caption} />
              <Calendar.NextButton className={styles.navButton} />
            </Calendar.Nav>
            <Calendar.Viewport className={styles.viewport}>
              <Calendar.Highlight className={styles.highlight} />
              <Calendar.Grid className={styles.grid} />
            </Calendar.Viewport>
          </Calendar.Root>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
