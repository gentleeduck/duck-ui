'use client'

import * as Accordion from '@gentleduck/primitives/accordion'
import styles from '../accordion.module.css'

const QUESTIONS = [
  { answer: 'من ثلاثة إلى خمسة أيام عمل في معظم المناطق.', question: 'كم يستغرق الشحن؟', value: 'shipping' },
  { answer: 'نعم، خلال 30 يومًا وفي عبوته الأصلية.', question: 'هل يمكنني إرجاع الطلب؟', value: 'returns' },
  { answer: 'كل منتج مضمون لمدة عامين ضد العيوب.', question: 'هل يوجد ضمان؟', value: 'warranty' },
]

export default function AccordionRtlExample() {
  return (
    <Accordion.Root className={styles.root} defaultValue="shipping" dir="rtl" lang="ar" type="single">
      {QUESTIONS.map((item) => (
        <Accordion.Item className={styles.item} key={item.value} value={item.value}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              {item.question}
              <Accordion.Indicator className={styles.indicator} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className={styles.content}>
            <div className={styles.answer}>{item.answer}</div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
