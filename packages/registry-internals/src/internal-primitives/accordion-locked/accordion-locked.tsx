'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import * as React from 'react'
import styles from '../accordion.module.css'

const SECTIONS = [
  { body: 'Three to five working days in most regions.', title: 'Shipping', value: 'shipping' },
  { body: 'Within 30 days, unworn and in its original packaging.', title: 'Returns', value: 'returns' },
  {
    body: 'Members get free returns and early access to sales.',
    locked: true,
    title: 'Members only',
    value: 'members',
  },
]

export default function AccordionLockedExample() {
  const [value, setValue] = React.useState('')

  return (
    <div className={styles.demo}>
      <Accordion.Root
        className={styles.root}
        onValueChange={(next) => {
          if (next !== 'members') setValue(next)
        }}
        type="single"
        value={value}>
        {SECTIONS.map((section) => (
          <Accordion.Item className={styles.item} key={section.value} value={section.value}>
            <Accordion.Header className={styles.header}>
              <Accordion.Trigger className={styles.trigger}>
                {section.title}
                {section.locked && <span className={styles.badge}>Sign in</span>}
                <Accordion.Indicator className={styles.indicator} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className={styles.content}>
              <div className={styles.answer}>{section.body}</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p className={styles.readout}>
        Open <strong>{value || 'None'}</strong>
      </p>
    </div>
  )
}
