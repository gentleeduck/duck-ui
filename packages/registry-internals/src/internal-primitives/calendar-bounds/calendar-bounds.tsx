'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6

export default function CalendarBoundsExample() {
  return (
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={new Date(2026, 2, 1)}
      disabled={[new Date(2026, 2, 17)]}
      fromDate={new Date(2026, 2, 10)}
      locale={{ locale: 'en-US' }}
      mode="single"
      toDate={new Date(2026, 3, 20)}
      unavailable={weekend}>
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
