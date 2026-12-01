'use client'

import { NativeAdapter, type Selection } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const day = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })
const list = new Intl.ListFormat('en-US')

function describe(ranges: Selection.DateRange<Date>[]) {
  if (!ranges.length) return 'none'
  return list.format(ranges.map(({ from, to }) => `${day.format(from)} to ${to ? day.format(to) : '...'}`))
}

export default function CalendarMultiRangeExample() {
  const [ranges, setRanges] = React.useState<Selection.DateRange<Date>[]>([])

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={new Date(2026, 2, 1)}
        locale={{ locale: 'en-US' }}
        mode="multi-range"
        onSelect={(value) => setRanges(Array.isArray(value) ? value.filter((entry) => 'from' in entry) : [])}>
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
      <output className={styles.status}>Picked: {describe(ranges)}</output>
    </div>
  )
}
