'use client'

import { NativeAdapter, type Selection } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const day = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })

function describe(range: Selection.DateRange<Date> | null) {
  if (!range) return 'none'
  return `${day.format(range.from)} to ${range.to ? day.format(range.to) : '...'}`
}

export default function CalendarRangeLengthExample() {
  const [range, setRange] = React.useState<Selection.DateRange<Date> | null>(null)

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={new Date(2026, 2, 1)}
        locale={{ locale: 'en-US' }}
        maxDays={7}
        minDays={3}
        mode="range"
        onSelect={(value) => setRange(value && 'from' in value ? value : null)}>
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
      <output className={styles.status}>Stay: {describe(range)}</output>
    </div>
  )
}
