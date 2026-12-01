'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogForceMountExample() {
  const [presses, setPresses] = React.useState(0)

  return (
    <div className={styles.demo}>
      <div className={styles.toolbar}>
        <AlertDialog.Root>
          <AlertDialog.Trigger className={styles.button}>Reset settings</AlertDialog.Trigger>
          <AlertDialog.Portal forceMount>
            <AlertDialog.Overlay className={`${styles.overlay} ${styles.kept}`} forceMount />
            <AlertDialog.Content className={`${styles.content} ${styles.kept}`} forceMount>
              <div className={styles.header}>
                <span aria-hidden="true" className={`${styles.icon} ${styles.warning}`} />
                <AlertDialog.Title className={styles.title}>Reset every setting?</AlertDialog.Title>
                <AlertDialog.Description className={styles.description}>
                  Every setting goes back to how it shipped.
                </AlertDialog.Description>
              </div>
              <div className={styles.footer}>
                <AlertDialog.Cancel className={styles.button}>Cancel</AlertDialog.Cancel>
                <AlertDialog.Action className={`${styles.button} ${styles.destructive}`}>Reset</AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
        <button className={styles.button} onClick={() => setPresses((count) => count + 1)} type="button">
          Press me
        </button>
      </div>
      <p className={styles.readout}>
        Pressed <strong>{presses}</strong> {presses === 1 ? 'time' : 'times'}
      </p>
    </div>
  )
}
