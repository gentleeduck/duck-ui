'use client'

import * as AlertDialog from '@gentleduck/primitives/alert-dialog'
import styles from '../alert-dialog.module.css'

export default function AlertDialogRtlExample() {
  return (
    <AlertDialog.Root dir="rtl">
      <AlertDialog.Trigger className={styles.button} dir="rtl" lang="ar">
        حذف المشروع
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={styles.overlay} />
        <AlertDialog.Content className={styles.content} lang="ar">
          <div className={styles.header}>
            <span aria-hidden="true" className={`${styles.icon} ${styles.trash}`} />
            <AlertDialog.Title className={styles.title}>هل تريد حذف المشروع؟</AlertDialog.Title>
            <AlertDialog.Description className={styles.description}>
              تُحذف ملفاته معه، ولا يمكن التراجع عن ذلك.
            </AlertDialog.Description>
          </div>
          <div className={styles.footer}>
            <AlertDialog.Cancel className={styles.button}>إلغاء</AlertDialog.Cancel>
            <AlertDialog.Action className={`${styles.button} ${styles.destructive}`}>حذف</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
