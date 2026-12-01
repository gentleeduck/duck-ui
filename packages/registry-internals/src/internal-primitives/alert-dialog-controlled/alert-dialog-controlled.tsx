'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import * as React from 'react'
import styles from '../alert-dialog.module.css'

const MEMBERS = [
  { email: 'ada@example.com', initials: 'AL', name: 'Ada Lovelace' },
  { email: 'grace@example.com', initials: 'GH', name: 'Grace Hopper' },
  { email: 'alan@example.com', initials: 'AT', name: 'Alan Turing' },
]

export default function AlertDialogControlledExample() {
  const [open, setOpen] = React.useState(false)
  const [member, setMember] = React.useState(MEMBERS[0].name)
  const [removed, setRemoved] = React.useState<string[]>([])
  const pressed = React.useRef<HTMLButtonElement>(null)

  return (
    <div className={styles.demo}>
      <ul aria-label="Members" className={styles.members}>
        {MEMBERS.map(({ email, initials, name }) => {
          const gone = removed.includes(name)
          return (
            <li className={styles.member} data-removed={gone || undefined} key={name}>
              <span aria-hidden="true" className={styles.avatar}>
                {initials}
              </span>
              <span className={styles.who}>
                <strong>{name}</strong>
                {email}
              </span>
              <button
                aria-label={`${gone ? 'Restore' : 'Remove'} ${name}`}
                className={styles.button}
                onClick={(event) => {
                  if (gone) {
                    setRemoved((list) => list.filter((entry) => entry !== name))
                  } else {
                    pressed.current = event.currentTarget
                    setMember(name)
                    setOpen(true)
                  }
                }}
                type="button">
                {gone ? 'Restore' : 'Remove'}
              </button>
            </li>
          )
        })}
      </ul>
      <AlertDialog.Root onOpenChange={setOpen} open={open}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className={styles.overlay} />
          <AlertDialog.Content className={styles.content} finalFocus={pressed}>
            <div className={styles.header}>
              <span aria-hidden="true" className={`${styles.icon} ${styles.trash}`} />
              <AlertDialog.Title className={styles.title}>Remove {member}?</AlertDialog.Title>
              <AlertDialog.Description className={styles.description}>
                They lose access to the workspace at once, and their open sessions end.
              </AlertDialog.Description>
            </div>
            <div className={styles.footer}>
              <AlertDialog.Cancel className={styles.button}>Cancel</AlertDialog.Cancel>
              <AlertDialog.Action
                className={`${styles.button} ${styles.destructive}`}
                onClick={() => setRemoved((list) => [...list, member])}>
                Remove
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  )
}
