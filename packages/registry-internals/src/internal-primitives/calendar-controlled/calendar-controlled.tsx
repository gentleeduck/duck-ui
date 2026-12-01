'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const title = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

export default function CalendarControlledExample() {
  const [month, setMonth] = React.useState(new Date(2026, 2, 1))
  const [selected, setSelected] = React.useState<Date | null>(new Date(2026, 2, 12))
  const [escapes, setEscapes] = React.useState(0)

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        locale={{ locale: 'en-US' }}
        mode="single"
        month={month}
        onDismiss={() => setEscapes((count) => count + 1)}
        onMonthChange={setMonth}
        onSelect={(value) => setSelected(value instanceof Date ? value : null)}
        selected={selected}>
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
      <div className={styles.actions}>
        <button className={styles.button} onClick={() => setMonth(new Date(2026, 5, 1))} type="button">
          Show June
        </button>
        <button className={styles.button} onClick={() => setSelected(null)} type="button">
          Clear
        </button>
      </div>
      <output className={styles.status}>
        {title.format(month)}, picked {selected ? format.format(selected) : 'none'}, Escape pressed {escapes} times
      </output>
    </div>
  )
}
