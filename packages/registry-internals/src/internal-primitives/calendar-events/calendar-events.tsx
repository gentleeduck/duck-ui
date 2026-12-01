'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })

const EVENTS = new Map([
  [new Date(2026, 2, 4).getTime(), 'Design review'],
  [new Date(2026, 2, 11).getTime(), 'Release'],
  [new Date(2026, 2, 19).getTime(), 'Offsite'],
  [new Date(2026, 2, 26).getTime(), 'Retro'],
])

export default function CalendarEventsExample() {
  const [picked, setPicked] = React.useState<Date | null>(new Date(2026, 2, 11))

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={new Date(2026, 2, 1)}
        locale={{ locale: 'en-US' }}
        mode="single"
        onSelect={(value) => setPicked(value instanceof Date ? value : null)}
        selected={picked}>
        <Calendar.Nav className={styles.nav}>
          <Calendar.PrevButton className={styles.navButton} />
          <Calendar.Header className={styles.caption} />
          <Calendar.NextButton className={styles.navButton} />
        </Calendar.Nav>
        <Calendar.Viewport className={styles.viewport}>
          <Calendar.Highlight className={styles.highlight} />
          <Calendar.Grid className={styles.grid}>
            {(day) => <Calendar.Day data-event={EVENTS.has(day.date.getTime()) ? '' : undefined} day={day} />}
          </Calendar.Grid>
        </Calendar.Viewport>
      </Calendar.Root>
      <output className={styles.status}>
        {picked ? `${format.format(picked)}: ${EVENTS.get(picked.getTime()) ?? 'nothing on'}` : 'No day picked'}
      </output>
    </div>
  )
}
