'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const QUESTIONS = [
  {
    answer: 'Three to five working days in most regions, and the next day in the capital.',
    question: 'How long does shipping take?',
    value: 'shipping',
  },
  {
    answer: 'Yes, within 30 days, unworn and in its original packaging.',
    question: 'Can I return an order?',
    value: 'returns',
  },
  {
    answer: 'Every product carries a two-year warranty against defects.',
    question: 'Is there a warranty?',
    value: 'warranty',
  },
]

export default function AccordionDefaultOpenExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="shipping" type="single">
      {QUESTIONS.map((item) => (
        <Accordion.Item className={styles.item} key={item.value} value={item.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {item.question}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{item.answer}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
