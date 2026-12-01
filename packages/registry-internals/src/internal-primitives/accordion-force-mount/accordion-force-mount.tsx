'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const SECTIONS = [
  { body: 'Two items, 148.00 with delivery.', title: 'Summary', value: 'summary' },
  { body: 'Overshirt in olive, size M. Wool scarf in sand.', title: 'Items', value: 'items' },
  { body: 'Standard delivery to the address on file.', title: 'Delivery', value: 'delivery' },
]

export default function AccordionForceMountExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="summary" type="single">
      {SECTIONS.map((section) => (
        <Accordion.Item className={`${styles.item} ${styles.collapse}`} key={section.value} value={section.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {section.title}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content} forceMount>
            <div className={styles.answer}>{section.body}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
