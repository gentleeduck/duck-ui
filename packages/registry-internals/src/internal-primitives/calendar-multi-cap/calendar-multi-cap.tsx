'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const day = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })
const list = new Intl.ListFormat('en-US')

export default function CalendarMultiCapExample() {
  const [days, setDays] = React.useState<Date[]>([])

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={new Date(2026, 2, 1)}
        locale={{ locale: 'en-US' }}
        maxDays={3}
        mode="multi"
        onSelect={(value) => setDays(Array.isArray(value) ? value.filter((entry) => entry instanceof Date) : [])}>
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
      <output className={styles.status}>
        {days.length} of 3 picked{days.length ? `: ${list.format(days.map((entry) => day.format(entry)))}` : ''}
      </output>
    </div>
  )
}
