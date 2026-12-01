'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import * as React from 'react'
import styles from '../accordion.module.css'

const SECTIONS = [
  { body: 'Free plan, renewed on the first of each month.', title: 'Plan', value: 'plan' },
  { body: '1,204 of 5,000 requests this month.', title: 'Usage', value: 'usage' },
  { body: 'Three invoices, the last one paid on 1 November.', title: 'Invoices', value: 'invoices' },
]

export default function AccordionDisabledExample() {
  const [disabled, setDisabled] = React.useState(true)

  return (
    <div className={styles.demo}>
      <Accordion.Root className={styles.root} defaultValue="plan" disabled={disabled} type="single">
        {SECTIONS.map((section) => (
          <Accordion.Item className={styles.item} key={section.value} value={section.value}>
            <Accordion.Header className={styles.header}>
              <Accordion.Trigger className={styles.trigger}>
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
      <div className={styles.toolbar}>
        <button className={styles.button} onClick={() => setDisabled((value) => !value)} type="button">
          {disabled ? 'Enable the accordion' : 'Disable the accordion'}
        </button>
      </div>
    </div>
  )
}
