'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const SECTIONS = [
  { body: 'A relaxed overshirt in heavy cotton twill, cut to layer.', title: 'Overview', value: 'overview' },
  { body: '100% cotton, 320 gsm. Machine wash at 30 degrees.', title: 'Specifications', value: 'specifications' },
  { body: '4.7 out of 5 from 212 reviews. Most say it runs true to size.', title: 'Reviews', value: 'reviews' },
]

export default function AccordionStyledTriggerExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="overview" type="single">
      {SECTIONS.map((section) => (
        <Accordion.Item className={styles.item} key={section.value} value={section.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={`${styles.trigger} ${styles.styled}`}>
              {section.title}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{section.body}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
