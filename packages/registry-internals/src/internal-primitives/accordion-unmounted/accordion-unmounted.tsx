'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const NOTES = [
  { body: 'Saved a minute ago, on this device only.', title: 'Draft', value: 'draft' },
  { body: 'Three earlier versions, the oldest from Monday.', title: 'History', value: 'history' },
]

export default function AccordionUnmountedExample() {
  return (
    <div className={styles.demo}>
      <Accordion.Root className={styles.root} type="single">
        {NOTES.map((note) => (
          <Accordion.Item className={styles.item} key={note.value} value={note.value}>
            <Accordion.Header className={styles.header}>
              <Accordion.Trigger className={styles.trigger}>
                {note.title}
                <Accordion.Indicator className={styles.indicator} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className={styles.content} hiddenUntilFound={false}>
              <div className={styles.answer}>{note.body}</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p className={styles.note}>
        Search the page for "earlier versions": a closed section is not in the page to find.
      </p>
    </div>
  )
}
