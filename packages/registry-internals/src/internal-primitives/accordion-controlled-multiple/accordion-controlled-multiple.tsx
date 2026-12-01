'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import * as React from 'react'
import styles from '../accordion.module.css'

const CHANNELS = [
  { body: 'Receipts, dispatch notices and delivery updates.', title: 'Email', value: 'email' },
  { body: 'A message when the parcel is out for delivery.', title: 'Text messages', value: 'sms' },
  { body: 'Price drops on the items you saved.', title: 'Push', value: 'push' },
]

export default function AccordionControlledMultipleExample() {
  const [value, setValue] = React.useState<string[]>(['email'])

  return (
    <div className={styles.demo}>
      <div className={styles.toolbar}>
        <button
          className={styles.button}
          disabled={value.length === CHANNELS.length}
          onClick={() => setValue(CHANNELS.map((channel) => channel.value))}
          type="button">
          Open all
        </button>
        <button className={styles.button} disabled={value.length === 0} onClick={() => setValue([])} type="button">
          Close all
        </button>
      </div>
      <Accordion.Root className={styles.root} onValueChange={setValue} type="multiple" value={value}>
        {CHANNELS.map((channel) => (
          <Accordion.Item className={styles.item} key={channel.value} value={channel.value}>
            <Accordion.Header className={styles.header}>
              <Accordion.Trigger className={styles.trigger}>
                {channel.title}
                <Accordion.Indicator className={styles.indicator} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className={styles.content}>
              <div className={styles.answer}>{channel.body}</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p className={styles.readout}>
        Open <strong>{value.length ? value.join(', ') : 'None'}</strong>
      </p>
    </div>
  )
}
