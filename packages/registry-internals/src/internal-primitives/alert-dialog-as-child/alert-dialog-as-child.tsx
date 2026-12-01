'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import styles from '../alert-dialog.module.css'

export default function AlertDialogAsChildExample() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <button
          aria-label="Delete the invoice"
          className={`${styles.button} ${styles.iconButton} ${styles.trash}`}
          type="button"
        />
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={styles.overlay} />
        <AlertDialog.Content className={styles.content}>
          <div className={styles.header}>
            <span aria-hidden="true" className={`${styles.icon} ${styles.trash}`} />
            <AlertDialog.Title className={styles.title}>Delete the invoice?</AlertDialog.Title>
            <AlertDialog.Description className={styles.description}>
              It leaves the ledger, and the list of invoices opens.
            </AlertDialog.Description>
          </div>
          <div className={styles.footer}>
            <AlertDialog.Cancel className={styles.button}>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <a className={`${styles.button} ${styles.destructive}`} href="#invoices">
                Delete and see invoices
              </a>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
