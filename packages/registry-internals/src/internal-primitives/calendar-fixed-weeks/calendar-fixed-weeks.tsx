'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()

export default function CalendarFixedWeeksExample() {
  return (
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={new Date(2026, 1, 1)}
      fixedWeeks
      locale={{ locale: 'en-US' }}
      mode="single"
      showOutsideDays={false}>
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
  )
}
