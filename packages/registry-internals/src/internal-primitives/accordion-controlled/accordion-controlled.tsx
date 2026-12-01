'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import * as React from 'react'
import styles from '../accordion.module.css'

const STEPS = [
  { body: 'Your name and the email the receipt goes to.', title: 'Details' },
  { body: 'Where the parcel is delivered.', title: 'Address' },
  { body: 'The card you pay with.', title: 'Payment' },
]

export default function AccordionControlledExample() {
  const [value, setValue] = React.useState('Details')
  const [focused, setFocused] = React.useState<string | null>(null)
  const at = STEPS.findIndex((step) => step.title === value)

  return (
    <div className={styles.demo}>
      <Accordion.Root
        className={styles.root}
        onFocusChange={setFocused}
        onValueChange={setValue}
        type="single"
        value={value}>
        {STEPS.map((step) => (
          <Accordion.Item className={styles.item} key={step.title} value={step.title}>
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
      <div className={styles.toolbar}>
        <button
          className={styles.button}
          disabled={at <= 0}
          onClick={() => setValue(STEPS[at - 1]?.title ?? '')}
          type="button">
          Back
        </button>
        <button
          className={`${styles.button} ${styles.primary}`}
          disabled={at >= STEPS.length - 1}
          onClick={() => setValue(STEPS[at + 1]?.title ?? '')}
          type="button">
          Next
        </button>
      </div>
      <p className={styles.readout}>
        Open <strong>{value || 'None'}</strong>, focused <strong>{focused ?? 'None'}</strong>
      </p>
    </div>
  )
}
