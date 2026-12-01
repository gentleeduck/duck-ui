'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const CHAPTERS = [
  { body: 'Install the package and import the parts you need.', title: 'Setting up', value: 'setup' },
  { body: 'Give each part a class, and style it by its data attributes.', title: 'Styling', value: 'styling' },
  { body: 'Render any part as your own element with asChild.', title: 'Composing', value: 'composing' },
]

export default function AccordionAsChildExample() {
  return (
    <Accordion.Root asChild className={styles.root} type="single">
      <section aria-label="Guide">
        {CHAPTERS.map((chapter) => (
          <Accordion.Item asChild className={styles.item} key={chapter.value} value={chapter.value}>
            <article>
              <Accordion.Header asChild className={styles.header}>
                <h2>
                  <Accordion.Trigger className={styles.trigger}>
                    {chapter.title}
                    <Accordion.Indicator className={styles.indicator} />
                  </Accordion.Trigger>
                </h2>
              </Accordion.Header>
              <Accordion.Content asChild className={styles.content}>
                <section>
                  <div className={styles.answer}>{chapter.body}</div>
                </section>
              </Accordion.Content>
            </article>
          </Accordion.Item>
        ))}
      </section>
    </Accordion.Root>
  )
}
