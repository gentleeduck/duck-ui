'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const FILTERS = [
  { options: 'XS, S, M, L and XL.', title: 'Size', value: 'size' },
  { options: 'Black, sand, olive and navy.', title: 'Colour', value: 'colour' },
  { options: 'Under 50, 50 to 100, and over 100.', title: 'Price', value: 'price' },
]

export default function AccordionNotAnimatedExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="size" type="single">
      {FILTERS.map((filter) => (
        <Accordion.Item className={styles.item} key={filter.value} value={filter.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {filter.title}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={`${styles.content} ${styles.instant}`}>
            <div className={styles.answer}>{filter.options}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
