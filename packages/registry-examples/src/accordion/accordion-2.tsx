import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

export default function Accordion2() {
  return (
    <Accordion className="w-87.5" defaultValue="details" type="single">
      <AccordionItem value="details">
        <AccordionTrigger>Product details</AccordionTrigger>
        <AccordionContent>
          A relaxed overshirt in heavyweight cotton twill, with two chest pockets and horn buttons.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="care">
        <AccordionTrigger>Materials and care</AccordionTrigger>
        <AccordionContent>Organic cotton. Wash cold and hang to dry.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping and returns</AccordionTrigger>
        <AccordionContent>Free shipping over $100, and free returns within 30 days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
