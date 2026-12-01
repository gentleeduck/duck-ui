'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const SETTINGS = [
  { body: 'Your name, email and the language the store speaks to you in.', title: 'Account', value: 'account' },
  { body: 'The card on file and where invoices are sent.', title: 'Billing', value: 'billing' },
  {
    body: 'Order updates by email, and offers only if you ask for them.',
    title: 'Notifications',
    value: 'notifications',
  },
]

export default function AccordionMultipleExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue={['account', 'notifications']} type="multiple">
      {SETTINGS.map((setting) => (
        <Accordion.Item className={styles.item} key={setting.value} value={setting.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {setting.title}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{setting.body}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
