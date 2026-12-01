'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogFinalFocusExample() {
  const undo = React.useRef<HTMLButtonElement>(null)
  const [archived, setArchived] = React.useState(false)

  return (
    <div className={styles.demo}>
      <div className={styles.toolbar}>
        <AlertDialog.Root>
          <AlertDialog.Trigger className={styles.button}>Archive the thread</AlertDialog.Trigger>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className={styles.overlay} />
            <AlertDialog.Content className={styles.content} finalFocus={undo}>
              <div className={styles.header}>
                <span aria-hidden="true" className={`${styles.icon} ${styles.calm} ${styles.archive}`} />
                <AlertDialog.Title className={styles.title}>Archive the thread?</AlertDialog.Title>
                <AlertDialog.Description className={styles.description}>
                  It leaves your inbox, and Undo brings it back.
                </AlertDialog.Description>
              </div>
              <div className={styles.footer}>
                <AlertDialog.Cancel className={styles.button}>Cancel</AlertDialog.Cancel>
                <AlertDialog.Action className={`${styles.button} ${styles.primary}`} onClick={() => setArchived(true)}>
                  Archive
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
        <button className={styles.button} onClick={() => setArchived(false)} ref={undo} type="button">
          Undo
        </button>
      </div>
      <p className={styles.readout}>
        The thread is <strong>{archived ? 'archived' : 'in the inbox'}</strong>
      </p>
    </div>
  )
}
