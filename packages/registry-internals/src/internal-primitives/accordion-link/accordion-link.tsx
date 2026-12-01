'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const POLICIES = [
  { body: 'Three to five working days in most regions.', title: 'Shipping', value: 'shipping' },
  { body: 'Within 30 days, unworn and in its original packaging.', title: 'Returns', value: 'returns' },
]

export default function AccordionLinkExample() {
  return (
    <div className={styles.demo}>
      <Accordion.Root className={styles.root} type="single">
        {POLICIES.map((policy) => (
          <Accordion.Item className={styles.item} key={policy.value} value={policy.value}>
            <Accordion.Header className={styles.header}>
              <Accordion.Trigger className={styles.trigger} id={`${policy.value}-policy`}>
                {policy.title}
                <Accordion.Indicator className={styles.indicator} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className={styles.content} id={`${policy.value}-answer`}>
              <div className={styles.answer}>{policy.body}</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <a className={styles.link} href="#returns-answer">
        Read the returns policy
      </a>
    </div>
  )
}
