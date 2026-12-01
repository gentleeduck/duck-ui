'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as Dialog from '@gentleduck/primitives/dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

export default function AlertDialogNestedExample() {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState('Duck UI')
  const [saved, setSaved] = React.useState('Duck UI')

  return (
    <div className={styles.demo}>
      <Dialog.Root
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setName(saved)
        }}
        open={open}>
        <Dialog.Trigger className={styles.button}>Rename the project</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.overlay} />
          <Dialog.Content className={styles.content}>
            <div className={styles.header}>
              <Dialog.Title className={styles.title}>Rename the project</Dialog.Title>
              <Dialog.Description className={styles.description}>
                Discarding the new name asks you first.
              </Dialog.Description>
            </div>
            <label className={styles.field}>
              Name
              <input onChange={(event) => setName(event.currentTarget.value)} value={name} />
            </label>
            <div className={styles.footer}>
              <AlertDialog.Root>
                <AlertDialog.Trigger className={styles.button}>Discard</AlertDialog.Trigger>
                <AlertDialog.Portal>
                  <AlertDialog.Overlay className={styles.overlay} />
                  <AlertDialog.Content className={styles.content}>
                    <div className={styles.header}>
                      <span aria-hidden="true" className={`${styles.icon} ${styles.warning}`} />
                      <AlertDialog.Title className={styles.title}>Discard the new name?</AlertDialog.Title>
                      <AlertDialog.Description className={styles.description}>
                        The project keeps its old name.
                      </AlertDialog.Description>
                    </div>
                    <div className={styles.footer}>
                      <AlertDialog.Cancel className={styles.button}>Keep editing</AlertDialog.Cancel>
                      <AlertDialog.Action
                        className={`${styles.button} ${styles.destructive}`}
                        onClick={() => setOpen(false)}>
                        Discard
                      </AlertDialog.Action>
                    </div>
                  </AlertDialog.Content>
                </AlertDialog.Portal>
              </AlertDialog.Root>
              <button
                className={`${styles.button} ${styles.primary}`}
                onClick={() => {
                  setSaved(name)
                  setOpen(false)
                }}
                type="button">
                Save
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <p className={styles.readout}>
        Name: <strong>{saved}</strong>
      </p>
    </div>
  )
}
