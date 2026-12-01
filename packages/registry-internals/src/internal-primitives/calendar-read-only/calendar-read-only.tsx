'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()

export default function CalendarReadOnlyExample() {
  return (
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={new Date(2026, 2, 1)}
      defaultSelected={new Date(2026, 2, 12)}
      locale={{ locale: 'en-US' }}
      mode="single"
      readOnly>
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
