'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogRequiredExample() {
  const [answer, setAnswer] = React.useState('none yet')

  return (
    <div className={styles.demo}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={styles.button}>Update the app</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className={styles.overlay} />
          <AlertDialog.Content className={styles.content} onEscapeKeyDown={(event) => event.preventDefault()}>
            <div className={styles.header}>
              <span aria-hidden="true" className={`${styles.icon} ${styles.calm} ${styles.refresh}`} />
              <AlertDialog.Title className={styles.title}>Restart to update?</AlertDialog.Title>
              <AlertDialog.Description className={styles.description}>
                The update is ready. Restart now, or later from the menu.
              </AlertDialog.Description>
            </div>
            <div className={styles.footer}>
              <AlertDialog.Cancel className={styles.button} onClick={() => setAnswer('later')}>
                Later
              </AlertDialog.Cancel>
              <AlertDialog.Action
                className={`${styles.button} ${styles.primary}`}
                onClick={() => setAnswer('restart now')}>
                Restart now
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <p className={styles.readout}>
        Answer: <strong>{answer}</strong>
      </p>
    </div>
  )
}
