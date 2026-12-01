'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

const TERMS = [
  'The service is provided as it is, and the provider may change or end it with thirty days of notice.',
  'You keep the rights to what you upload, and grant the provider what it needs to host and show it to you.',
  'Payments renew each month until cancelled, and a cancelled plan runs to the end of the month it was paid for.',
  'Accounts used to send spam, or to reach other accounts without leave, are closed without notice.',
  'Either side may end the agreement in writing. What you uploaded stays exportable for thirty days after.',
  'These terms follow the law of the place the provider is registered, whose courts settle any dispute.',
]

export default function AlertDialogLongContentExample() {
  const [accepted, setAccepted] = React.useState<boolean>()

  return (
    <div className={styles.demo}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={styles.button}>Review the terms</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className={styles.overlay} />
          <AlertDialog.Content className={styles.content}>
            <div className={styles.header}>
              <span aria-hidden="true" className={`${styles.icon} ${styles.calm} ${styles.document}`} />
              <AlertDialog.Title className={styles.title}>Accept the new terms?</AlertDialog.Title>
              <AlertDialog.Description className={styles.description}>
                Read them through before you accept.
              </AlertDialog.Description>
            </div>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard scrolls the terms through this stop */}
            <section aria-label="Terms" className={styles.terms} tabIndex={0}>
              {TERMS.map((term) => (
                <p key={term}>{term}</p>
              ))}
            </section>
            <div className={styles.footer}>
              <AlertDialog.Cancel className={styles.button} onClick={() => setAccepted(false)}>
                Decline
              </AlertDialog.Cancel>
              <AlertDialog.Action className={`${styles.button} ${styles.primary}`} onClick={() => setAccepted(true)}>
                Accept
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <p className={styles.readout}>
        Terms <strong>{accepted === undefined ? 'not reviewed yet' : accepted ? 'accepted' : 'declined'}</strong>
      </p>
    </div>
  )
}
