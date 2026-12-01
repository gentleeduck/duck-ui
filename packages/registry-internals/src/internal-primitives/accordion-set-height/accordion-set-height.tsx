'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import type * as React from 'react'
import styles from '../accordion.module.css'

const TERMS = [
  'Orders are confirmed by email once payment clears.',
  'Prices include tax where the law asks for it, and shipping is shown before you pay.',
  'You can return an unworn item within thirty days for a full refund.',
  'Refunds go back to the card you paid with, within ten working days.',
]

export default function AccordionSetHeightExample() {
  return (
    <Accordion.Root className={styles.root} type="single">
      <Accordion.Item className={styles.item} value="terms">
        <Accordion.Header className={styles.header}>
          <Accordion.Trigger className={styles.trigger}>
            Terms of sale
            <Accordion.Indicator className={styles.indicator} />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content
          className={`${styles.content} ${styles.capped}`}
          style={{ '--gentleduck-accordion-content-height': '120px' } as React.CSSProperties}
          tabIndex={0}>
          <div className={styles.answer}>
            {TERMS.map((term) => (
              <p key={term}>{term}</p>
            ))}
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}
