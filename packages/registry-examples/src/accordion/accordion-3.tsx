import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'
import { CircleChevronDown } from 'lucide-react'

const TOPICS = [
  { answer: 'Create a workspace, then invite your team from Settings.', title: 'Getting started' },
  { answer: 'Connect GitHub, Slack and Linear from the Integrations page.', title: 'Integrations' },
  { answer: 'Plans are billed monthly, and you can cancel at any time.', title: 'Billing' },
]

export default function Accordion3() {
  return (
    <Accordion className="w-87.5" type="single">
      {TOPICS.map((topic) => (
        <AccordionItem key={topic.title} value={topic.title}>
          <AccordionTrigger icon={<CircleChevronDown aria-hidden="true" className="size-5 text-muted-foreground" />}>
            {topic.title}
          </AccordionTrigger>
          <AccordionContent>{topic.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
