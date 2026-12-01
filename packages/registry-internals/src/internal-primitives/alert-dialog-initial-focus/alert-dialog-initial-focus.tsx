'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogInitialFocusExample() {
  const publish = React.useRef<HTMLButtonElement>(null)

  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger className={styles.button}>Publish</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={styles.overlay} />
        <AlertDialog.Content className={styles.content} initialFocus={publish}>
          <div className={styles.header}>
            <span aria-hidden="true" className={`${styles.icon} ${styles.calm} ${styles.send}`} />
            <AlertDialog.Title className={styles.title}>Publish the post?</AlertDialog.Title>
            <AlertDialog.Description className={styles.description}>
              It goes out to every subscriber by email as soon as you publish.
            </AlertDialog.Description>
          </div>
          <div className={styles.footer}>
            <AlertDialog.Cancel className={styles.button}>Not yet</AlertDialog.Cancel>
            <AlertDialog.Action className={`${styles.button} ${styles.primary}`} ref={publish}>
              Publish
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
