'use client'

import { NativeAdapter, type Selection } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const day = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })
const title = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

function describe(range: Selection.DateRange<Date> | null) {
  if (!range) return 'none'
  return `${day.format(range.from)} to ${range.to ? day.format(range.to) : '...'}`
}

export default function CalendarRangeExample() {
  const [range, setRange] = React.useState<Selection.DateRange<Date> | null>(null)
  const [month, setMonth] = React.useState(new Date(2026, 2, 1))

  return (
    <div className={`${styles.demo} ${styles.room}`}>
      <Calendar.Root
        adapter={adapter}
        className={`${styles.calendar} ${styles.paged}`}
        defaultMonth={new Date(2026, 2, 1)}
        locale={{ locale: 'en-US' }}
        mode="range"
        numberOfMonths={2}
        onMonthChange={setMonth}
        onSelect={(value) => setRange(value && 'from' in value ? value : null)}
        pageBehavior="visible"
        showOutsideDays={false}>
        <Calendar.Nav className={styles.pager}>
          <Calendar.PrevButton className={styles.navButton} />
          <Calendar.NextButton className={styles.navButton} />
        </Calendar.Nav>
        <Calendar.Viewport className={styles.viewport}>
          <Calendar.Highlight className={styles.highlight} />
          <div className={styles.months}>
            <div className={styles.month}>
              <Calendar.Header className={styles.caption} />
              <Calendar.Grid className={styles.grid} month={0} />
            </div>
            <div className={styles.month}>
              <span aria-hidden="true" className={styles.caption}>
                {title.format(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
              </span>
              <Calendar.Grid className={styles.grid} month={1} />
            </div>
          </div>
        </Calendar.Viewport>
      </Calendar.Root>
      <output className={styles.status}>Picked: {describe(range)}</output>
    </div>
  )
}
