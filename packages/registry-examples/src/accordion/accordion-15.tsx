import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

export default function Accordion15() {
  return (
    <section className="w-87.5">
      <h3 className="mb-1 font-semibold text-lg">Billing</h3>
      <Accordion type="single">
        <AccordionItem value="methods">
          <AccordionTrigger level={4}>Payment methods</AccordionTrigger>
          <AccordionContent>Cards, Apple Pay and bank transfer.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="invoices">
          <AccordionTrigger level={4}>Invoices</AccordionTrigger>
          <AccordionContent>Sent as a PDF on the first of each month.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="refunds">
          <AccordionTrigger level={4}>Refunds</AccordionTrigger>
          <AccordionContent>Back to the card you paid with, within five working days.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}
