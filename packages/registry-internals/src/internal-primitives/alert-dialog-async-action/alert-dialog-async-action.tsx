'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogAsyncActionExample() {
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [archived, setArchived] = React.useState(0)

  async function archive(event: React.MouseEvent) {
    event.preventDefault()
    setBusy(true)
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setBusy(false)
    setArchived((count) => count + 1)
    setOpen(false)
  }

  return (
    <div className={styles.demo}>
      <AlertDialog.Root onOpenChange={(next) => busy || setOpen(next)} open={open}>
        <AlertDialog.Trigger className={styles.button}>Archive workspace</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className={styles.overlay} />
          <AlertDialog.Content aria-busy={busy} className={styles.content}>
            <div className={styles.header}>
              <span aria-hidden="true" className={`${styles.icon} ${styles.archive}`} />
              <AlertDialog.Title className={styles.title}>Archive the workspace?</AlertDialog.Title>
              <AlertDialog.Description className={styles.description}>
                Members lose access until an owner restores it.
              </AlertDialog.Description>
            </div>
            <div className={styles.footer}>
              <AlertDialog.Cancel className={styles.button} disabled={busy}>
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action
                className={`${styles.button} ${styles.destructive}`}
                disabled={busy}
                onClick={archive}>
                {busy && <span aria-hidden="true" className={styles.spinner} />}
                {busy ? 'Archiving...' : 'Archive'}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <p className={styles.readout}>
        Archived <strong>{archived}</strong> {archived === 1 ? 'time' : 'times'}
      </p>
    </div>
  )
}
