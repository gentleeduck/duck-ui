'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import styles from '../alert-dialog.module.css'

export default function AlertDialogMotionExample() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger className={styles.button}>Delete project</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={`${styles.overlay} ${styles.spring}`} />
        <AlertDialog.Content className={`${styles.content} ${styles.spring}`}>
          <div className={styles.header}>
            <span aria-hidden="true" className={`${styles.icon} ${styles.trash}`} />
            <AlertDialog.Title className={styles.title}>Delete the project?</AlertDialog.Title>
            <AlertDialog.Description className={styles.description}>
              Its files go with it, and this cannot be undone.
            </AlertDialog.Description>
          </div>
          <div className={styles.footer}>
            <AlertDialog.Cancel className={styles.button}>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action className={`${styles.button} ${styles.destructive}`}>Delete</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
