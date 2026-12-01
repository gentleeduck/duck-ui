'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()

export default function CalendarViewsExample() {
  return (
    <Calendar.Root
      adapter={adapter}
      className={`${styles.calendar} ${styles.views}`}
      defaultMonth={new Date(2026, 2, 1)}
      locale={{ locale: 'en-US' }}
      mode="single">
      <div className={styles.switcher}>
        <Calendar.ViewTrigger className={styles.segment} view="days">
          Days
        </Calendar.ViewTrigger>
        <Calendar.ViewTrigger className={styles.segment} view="months">
          Months
        </Calendar.ViewTrigger>
        <Calendar.ViewTrigger className={styles.segment} view="years">
          Years
        </Calendar.ViewTrigger>
      </div>
      <div className={styles.nav}>
        <Calendar.Header className={styles.caption} />
      </div>
      <Calendar.Viewport className={styles.viewport}>
        <Calendar.Highlight className={styles.highlight} />
        <Calendar.Grid className={styles.grid} />
        <Calendar.MonthView className={styles.view} />
        <Calendar.YearView className={styles.view} />
      </Calendar.Viewport>
    </Calendar.Root>
  )
}
