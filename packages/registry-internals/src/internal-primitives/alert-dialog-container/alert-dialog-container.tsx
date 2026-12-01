'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogContainerExample() {
  const [frame, setFrame] = React.useState<HTMLDivElement | null>(null)

  return (
    <div className={styles.demo}>
      <div className={styles.window} ref={setFrame}>
        <div className={styles.windowBar}>
          Billing
          <AlertDialog.Root>
            <AlertDialog.Trigger className={styles.button}>Cancel the plan</AlertDialog.Trigger>
            <AlertDialog.Portal container={frame}>
              <AlertDialog.Overlay className={`${styles.overlay} ${styles.contained}`} />
              <AlertDialog.Content className={`${styles.content} ${styles.contained}`}>
                <div className={styles.header}>
                  <span aria-hidden="true" className={`${styles.icon} ${styles.warning}`} />
                  <AlertDialog.Title className={styles.title}>Cancel the plan?</AlertDialog.Title>
                  <AlertDialog.Description className={styles.description}>
                    It runs to the end of the month you paid for.
                  </AlertDialog.Description>
                </div>
                <div className={styles.footer}>
                  <AlertDialog.Cancel className={styles.button}>Keep it</AlertDialog.Cancel>
                  <AlertDialog.Action className={`${styles.button} ${styles.destructive}`}>
                    Cancel the plan
                  </AlertDialog.Action>
                </div>
              </AlertDialog.Content>
            </AlertDialog.Portal>
          </AlertDialog.Root>
        </div>
        <p className={styles.windowBody}>
          The dialog opens inside this window, and its overlay covers only the window.
        </p>
      </div>
    </div>
  )
}
