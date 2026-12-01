'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import type * as React from 'react'
import styles from '../accordion.module.css'

const ORDERS = [
  { body: 'The email that confirmed it carries a tracking link.', title: 'Where is my order?', value: 'tracking' },
  { body: 'Until it ships, from the order page.', title: 'Can I change it?', value: 'changes' },
]

function Section({ value, title, children }: { value: string; title: string; children: React.ReactNode }) {
  return (
    <Accordion.Item className={styles.item} value={value}>
      <Accordion.Header className={styles.header}>
        <Accordion.Trigger className={styles.trigger}>
          {title}
          <Accordion.Indicator className={styles.indicator} />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className={styles.content}>
        <div className={styles.answer}>{children}</div>
      </Accordion.Content>
    </Accordion.Item>
  )
}

export default function AccordionNestedExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="orders" type="single">
      <Section title="Orders" value="orders">
        <Accordion.Root className={`${styles.root} ${styles.inner}`} type="multiple">
          {ORDERS.map((order) => (
            <Section key={order.value} title={order.title} value={order.value}>
              {order.body}
            </Section>
          ))}
        </Accordion.Root>
      </Section>
      <Section title="Account" value="account">
        Your details and saved addresses.
      </Section>
    </Accordion.Root>
  )
}
