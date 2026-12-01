'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const SECTIONS = [
  { body: 'Free plan, renewed on the first of each month.', title: 'Plan', value: 'plan' },
  { body: 'Connect your identity provider.', disabled: true, title: 'Single sign-on', value: 'sso' },
  { body: '1,204 of 5,000 requests this month.', title: 'Usage', value: 'usage' },
]

export default function AccordionDisabledItemExample() {
  return (
    <Accordion.Root className={styles.root} type="single">
      {SECTIONS.map((section) => (
        <Accordion.Item className={styles.item} disabled={section.disabled} key={section.value} value={section.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {section.title}
              {section.disabled && <span className={styles.badge}>Enterprise</span>}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{section.body}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
