'use client'

import { PersianAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new PersianAdapter()
const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export default function CalendarPersianExample() {
  const [picked, setPicked] = React.useState<Date | null>(null)

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={new Date(2026, 2, 1)}
        locale={{ locale: 'fa-IR' }}
        mode="single"
        onSelect={(value) => setPicked(value instanceof Date ? value : null)}>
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
      <output className={styles.status}>Picked: {picked ? format.format(picked) : 'none'}</output>
    </div>
  )
}
