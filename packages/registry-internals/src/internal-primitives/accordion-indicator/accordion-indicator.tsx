'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const FEATURES = [
  { detail: '100 GB, shared across the team.', title: 'Storage', value: 'storage' },
  { detail: 'Up to ten people, each with their own sign-in.', title: 'Seats', value: 'seats' },
  { detail: 'Email within one working day, and chat on weekdays.', title: 'Support', value: 'support' },
]

export default function AccordionIndicatorExample() {
  return (
    <Accordion.Root className={styles.root} type="single">
      {FEATURES.map((feature) => (
        <Accordion.Item className={styles.item} key={feature.value} value={feature.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {feature.title}
              <Accordion.Indicator className={`${styles.indicator} ${styles.plus}`} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{feature.detail}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
