'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogDefaultOpenExample() {
  const [visit, setVisit] = React.useState(0)

  return (
    <div className={styles.toolbar}>
      <button className={styles.button} onClick={() => setVisit((count) => count + 1)} type="button">
        {visit === 0 ? 'Load the page' : 'Load it again'}
      </button>
      {visit > 0 && (
        <AlertDialog.Root defaultOpen key={visit}>
          <AlertDialog.Trigger className={styles.button}>Leave the page</AlertDialog.Trigger>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className={styles.overlay} />
            <AlertDialog.Content className={styles.content}>
              <div className={styles.header}>
                <span aria-hidden="true" className={`${styles.icon} ${styles.warning}`} />
                <AlertDialog.Title className={styles.title}>Leave with unsaved changes?</AlertDialog.Title>
                <AlertDialog.Description className={styles.description}>
                  Your edits to the invoice are not saved yet, and leaving drops them.
                </AlertDialog.Description>
              </div>
              <div className={styles.footer}>
                <AlertDialog.Cancel className={styles.button}>Stay</AlertDialog.Cancel>
                <AlertDialog.Action className={`${styles.button} ${styles.destructive}`}>Leave</AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      )}
    </div>
  )
}
