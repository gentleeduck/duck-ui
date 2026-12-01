import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

export default function Accordion13() {
  return (
    <div className="flex w-87.5 flex-col gap-4">
      <Accordion type="single">
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Three to five working days in most regions.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionContent id="returns-policy">Within 30 days, in the original packaging.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <p className="text-muted-foreground text-sm">
        Not right?{' '}
        <a className="font-medium text-foreground underline underline-offset-4" href="#returns-policy">
          Read the returns policy
        </a>
      </p>
    </div>
  )
}
