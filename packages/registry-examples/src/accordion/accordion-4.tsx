import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

const QUESTIONS = [
  { answer: 'Yes, 14 days on any plan, with no card needed.', question: 'Is there a free trial?', value: 'trial' },
  {
    answer: 'Any time. The new plan starts with your next bill.',
    question: 'Can I change plans later?',
    value: 'plans',
  },
  { answer: 'Within 30 days of any payment, no questions asked.', question: 'Do you offer refunds?', value: 'refunds' },
  {
    answer: 'Each person who signs in takes one. Add or remove them as you go.',
    question: 'How do seats work?',
    value: 'seats',
  },
]

// The item is the `group`, so the vertical bar turns flat into a minus as its item opens.
function PlusMinus() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.5"
      viewBox="0 0 16 16">
      <path d="M3 8h10" />
      <path
        className="origin-center transition-transform duration-200 ease-(--gentleduck-motion-ease) [transform-box:fill-box] group-data-[state=open]:rotate-90 motion-reduce:transition-none"
        d="M8 3v10"
      />
    </svg>
  )
}

export default function Accordion4() {
  return (
    <Accordion className="w-87.5" defaultValue={['trial', 'plans']} type="multiple">
      {QUESTIONS.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger className="hover:no-underline" icon={<PlusMinus />}>
            {item.question}
          </AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
