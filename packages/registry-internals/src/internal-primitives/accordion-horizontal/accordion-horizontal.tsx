'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const SHIFTS = [
  { day: 'Monday', hours: '9:00 to 17:00', role: 'Front desk' },
  { day: 'Tuesday', hours: '10:00 to 16:00', role: 'Stockroom' },
  { day: 'Wednesday', hours: '8:00 to 12:00', role: 'Deliveries' },
]

export default function AccordionHorizontalExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="Tuesday" orientation="horizontal" type="single">
      {SHIFTS.map((shift) => (
        <Accordion.Item className={styles.item} key={shift.day} value={shift.day}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {shift.day}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>
              <strong>{shift.hours}</strong>
              <p>{shift.role}</p>
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
