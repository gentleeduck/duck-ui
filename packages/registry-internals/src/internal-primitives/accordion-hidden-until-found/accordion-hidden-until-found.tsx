'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const FACTS = [
  { body: 'An otter can hold its breath for eight minutes.', title: 'Rivers', value: 'rivers' },
  { body: 'A red squirrel buries thousands of seeds each autumn.', title: 'Forests', value: 'forests' },
  { body: 'A puffin can carry a dozen fish in its beak at once.', title: 'Coasts', value: 'coasts' },
]

export default function AccordionHiddenUntilFoundExample() {
  return (
    <div className={styles.demo}>
      <Accordion.Root className={styles.root} type="single">
        {FACTS.map((fact) => (
          <Accordion.Item className={styles.item} key={fact.value} value={fact.value}>
            <Accordion.Header className={styles.header}>
              <Accordion.Trigger className={styles.trigger}>
                {fact.title}
                <Accordion.Indicator className={styles.indicator} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className={styles.content}>
              <div className={styles.answer}>{fact.body}</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p className={styles.note}>Search the page for "puffin", and the item holding it opens.</p>
    </div>
  )
}
