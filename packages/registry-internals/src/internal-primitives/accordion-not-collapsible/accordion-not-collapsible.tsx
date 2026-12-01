'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const STEPS = [
  { body: 'Two items, ready to check out.', title: 'Cart', value: 'cart' },
  { body: 'Standard delivery, three to five working days.', title: 'Delivery', value: 'delivery' },
  { body: 'The card ending in 4242.', title: 'Payment', value: 'payment' },
]

export default function AccordionNotCollapsibleExample() {
  return (
    <Accordion.Root className={styles.root} collapsible={false} defaultValue="cart" type="single">
      {STEPS.map((step) => (
        <Accordion.Item className={styles.item} key={step.value} value={step.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {step.title}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{step.body}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
