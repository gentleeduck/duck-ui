'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogEventsExample() {
  const [log, setLog] = React.useState<{ id: number; text: string }[]>([])
  const next = React.useRef(0)
  const record = (text: string) => setLog((entries) => [{ id: next.current++, text }, ...entries].slice(0, 5))

  return (
    <div className={styles.demo}>
      <AlertDialog.Root onOpenChange={(open) => record(`onOpenChange ${open}`)}>
        <AlertDialog.Trigger className={styles.button}>Delete project</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className={styles.overlay} />
          <AlertDialog.Content
            className={styles.content}
            onCloseAutoFocus={() => record('onCloseAutoFocus')}
            onEscapeKeyDown={() => record('onEscapeKeyDown')}
            onOpenAutoFocus={() => record('onOpenAutoFocus')}>
            <div className={styles.header}>
              <span aria-hidden="true" className={`${styles.icon} ${styles.trash}`} />
              <AlertDialog.Title className={styles.title}>Delete the project?</AlertDialog.Title>
              <AlertDialog.Description className={styles.description}>
                Its files go with it, and this cannot be undone.
              </AlertDialog.Description>
            </div>
            <div className={styles.footer}>
              <AlertDialog.Cancel className={styles.button} onClick={() => record('Cancel pressed')}>
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action
                className={`${styles.button} ${styles.destructive}`}
                onClick={() => record('Action pressed')}>
                Delete
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <div className={styles.logHeader}>
        Events
        <button className={styles.button} disabled={log.length === 0} onClick={() => setLog([])} type="button">
          Clear
        </button>
      </div>
      {log.length === 0 ? (
        <p className={styles.log}>Open the dialog to see its events.</p>
      ) : (
        <ol aria-label="Events" className={styles.log}>
          {log.map((entry) => (
            <li key={entry.id}>{entry.text}</li>
          ))}
        </ol>
      )}
    </div>
  )
}
