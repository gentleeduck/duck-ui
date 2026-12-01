'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import * as React from 'react'
import styles from '../accordion.module.css'

const QUESTIONS = [
  {
    answer: 'Three to five working days in most regions.',
    question: 'How long does shipping take?',
    value: 'shipping',
  },
  {
    answer: 'Yes, within 30 days, unworn and in its original packaging.',
    question: 'Can I return an order?',
    value: 'returns',
  },
  { answer: 'Every product carries a two-year warranty.', question: 'Is there a warranty?', value: 'warranty' },
]

const ABROAD = {
  answer: 'To 40 countries, with duties paid at checkout.',
  question: 'Do you ship abroad?',
  value: 'abroad',
}

export default function AccordionDynamicExample() {
  const [items, setItems] = React.useState(QUESTIONS)
  const added = items[0] === ABROAD
  const hasReturns = items.some((item) => item.value === 'returns')

  return (
    <div className={styles.demo}>
      <div className={styles.toolbar}>
        <button
          className={styles.button}
          disabled={added}
          onClick={() => setItems((current) => [ABROAD, ...current])}
          type="button">
          Add a question first
        </button>
        <button
          className={styles.button}
          disabled={!hasReturns}
          onClick={() => setItems((current) => current.filter((item) => item.value !== 'returns'))}
          type="button">
          Remove returns
        </button>
        <button
          className={styles.button}
          disabled={!added && hasReturns}
          onClick={() => setItems(QUESTIONS)}
          type="button">
          Reset
        </button>
      </div>
      <Accordion.Root className={styles.root} defaultValue="warranty" type="single">
        {items.map((item) => (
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
    </div>
  )
}
