'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()
const FORMATS = ['short', 'narrow', 'long'] as const

export default function CalendarWeekdayNamesExample() {
  return (
    <div className={`${styles.systems} ${styles.room}`}>
      {FORMATS.map((format) => (
        <figure className={styles.system} key={format}>
          <Calendar.Root
            adapter={adapter}
            aria-label={`Weekdays ${format}`}
            className={format === 'long' ? `${styles.calendar} ${styles.wide}` : styles.calendar}
            defaultMonth={new Date(2026, 2, 1)}
            locale={{ locale: 'en-US', weekdayFormat: format }}
            mode="single">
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
          <figcaption>{format}</figcaption>
        </figure>
      ))}
    </div>
  )
}
