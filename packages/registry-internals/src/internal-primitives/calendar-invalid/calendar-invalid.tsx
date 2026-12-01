'use client'

import { NativeAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import * as React from 'react'
import styles from '../calendar.module.css'

const adapter = new NativeAdapter()

export default function CalendarInvalidExample() {
  const error = React.useId()

  return (
    <div className={styles.demo}>
      <Calendar.Root
        adapter={adapter}
        aria-describedby={error}
        className={styles.calendar}
        defaultMonth={new Date(2026, 2, 1)}
        defaultSelected={{ from: new Date(2026, 2, 10), to: new Date(2026, 2, 12) }}
        invalid
        locale={{ locale: 'en-US' }}
        mode="range">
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
      <p className={styles.error} id={error}>
        Pick a stay of at least four nights.
      </p>
    </div>
  )
}
