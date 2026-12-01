'use client'

import {
  Accordion,
  MotionAccordionContent,
  MotionAccordionItem,
  MotionAccordionTrigger,
} from '@gentleduck/registry-ui/accordion'

const QUESTIONS = [
  { answer: 'Within three working days.', question: 'When does it ship?', value: 'ship' },
  { answer: 'Free within thirty days.', question: 'Can I return it?', value: 'return' },
  { answer: 'Two years on every part.', question: 'Is there a warranty?', value: 'warranty' },
]

export default function Accordion9() {
  return (
    // `MotionAccordion` would number the items itself, top down, over the `index` given here.
    <Accordion className="w-87.5" type="single">
      {QUESTIONS.map((item, place) => (
        <MotionAccordionItem index={QUESTIONS.length - 1 - place} key={item.value} value={item.value}>
          <MotionAccordionTrigger>{item.question}</MotionAccordionTrigger>
          <MotionAccordionContent>{item.answer}</MotionAccordionContent>
        </MotionAccordionItem>
      ))}
    </Accordion>
  )
}
