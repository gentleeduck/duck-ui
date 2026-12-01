'use client'

import { HebrewAdapter, IslamicAdapter, NativeAdapter, PersianAdapter } from '@gentleduck/calendar'
import * as Calendar from '@gentleduck/primitives/calendar'
import styles from '../calendar.module.css'

const SYSTEMS = [
  { adapter: new NativeAdapter(), locale: 'en-US', name: 'Gregorian' },
  { adapter: new PersianAdapter(), locale: 'fa-IR', name: 'Persian' },
  { adapter: new IslamicAdapter(), locale: 'ar-SA', name: 'Islamic' },
  { adapter: new HebrewAdapter(), locale: 'he-IL', name: 'Hebrew' },
]

const nowruz = new Date(2026, 2, 20)

export default function CalendarSystemsExample() {
  return (
    <div className={styles.systems}>
      {SYSTEMS.map((system) => (
        <figure className={styles.system} key={system.name}>
          <Calendar.Root
            adapter={system.adapter}
            aria-label={`${system.name} calendar`}
            className={styles.calendar}
            defaultMonth={nowruz}
            defaultSelected={nowruz}
            locale={{ locale: system.locale }}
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
          <figcaption>{system.name}</figcaption>
        </figure>
      ))}
    </div>
  )
}
