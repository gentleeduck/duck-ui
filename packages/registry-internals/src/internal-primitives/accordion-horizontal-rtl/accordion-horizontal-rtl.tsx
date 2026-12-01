'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const SHIFTS = [
  { day: 'الإثنين', hours: '9:00 إلى 17:00', role: 'الاستقبال' },
  { day: 'الثلاثاء', hours: '10:00 إلى 16:00', role: 'المخزن' },
  { day: 'الأربعاء', hours: '8:00 إلى 12:00', role: 'التوصيل' },
]

export default function AccordionHorizontalRtlExample() {
  return (
    <Accordion.Root
      className={styles.root}
      defaultValue="الثلاثاء"
      dir="rtl"
      lang="ar"
      orientation="horizontal"
      type="single">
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
