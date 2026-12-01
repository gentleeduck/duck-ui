'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import * as React from 'react'
import styles from '../accordion.module.css'

const QUESTIONS = [
  { answer: 'Three to five working days in most regions.', question: 'Shipping', value: 'shipping' },
  { answer: 'Within 30 days, unworn and in its original packaging.', question: 'Returns', value: 'returns' },
  { answer: 'Two years against defects, on every product.', question: 'Warranty', value: 'warranty' },
]

export default function AccordionEventsExample() {
  const [log, setLog] = React.useState<{ id: number; text: string }[]>([])
  const next = React.useRef(0)
  const record = (text: string) => setLog((entries) => [{ id: next.current++, text }, ...entries].slice(0, 5))

  return (
    <div className={styles.demo}>
      <Accordion.Root
        className={styles.root}
        onFocusChange={(value) => record(`onFocusChange ${value ?? 'null'}`)}
        onValueChange={(value) => record(`onValueChange ${value || "''"}`)}
        type="single">
        {QUESTIONS.map((item) => (
          <Accordion.Item
            className={styles.item}
            key={item.value}
            onOpenChange={(open) => record(`${item.value} onOpenChange ${open}`)}
            value={item.value}>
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
      <div className={styles.logHeader}>
        Events
        <button className={styles.button} disabled={log.length === 0} onClick={() => setLog([])} type="button">
          Clear
        </button>
      </div>
      {log.length === 0 ? (
        <p className={styles.log}>Focus or open an item to see its events.</p>
      ) : (
        <ol aria-label="Events" className={styles.log}>
          {log.map((entry) => (
            <li key={entry.id}>{entry.text}</li>
          ))}
        </ol>
      )}
    </div>
  )
}
