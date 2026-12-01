'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const CHAPTERS = [
  { body: 'Install the package, then import the parts you need.', title: 'Install' },
  { body: 'Give each part a class, and style it by its data attributes.', title: 'Style' },
  { body: 'Every part takes asChild, so it renders as your own element.', title: 'Compose' },
]

export default function AccordionWithoutValuesExample() {
  return (
    <Accordion.Root className={styles.root} type="single">
      {CHAPTERS.map((chapter) => (
        <Accordion.Item className={styles.item} key={chapter.title}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {chapter.title}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{chapter.body}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
