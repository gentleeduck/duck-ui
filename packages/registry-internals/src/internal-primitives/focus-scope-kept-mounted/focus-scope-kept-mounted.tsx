'use client'

import { FocusScope } from '@gentleduck/primitives/focus-scope'
import * as React from 'react'
import styles from '../primitives.module.css'

export default function FocusScopeKeptMountedExample() {
  const [editing, setEditing] = React.useState(false)

  return (
    <div className={styles.stack}>
      <button className={styles.button} onClick={() => setEditing(true)} type="button">
        Edit the name
      </button>
      <FocusScope active={editing} className={styles.box} hidden={!editing} loop trapped={editing}>
        <div className={styles.row}>
          <input aria-label="Name" className={styles.input} defaultValue="Ada Lovelace" />
          <button className={styles.button} onClick={() => setEditing(false)} type="button">
            Done
          </button>
        </div>
      </FocusScope>
    </div>
  )
}
