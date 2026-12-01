import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

export default function Accordion12() {
  return (
    <Accordion className="w-87.5" collapsible={false} defaultValue="cart" type="single">
      <AccordionItem value="cart">
        <AccordionTrigger>Cart</AccordionTrigger>
        <AccordionContent>Two items, ready to check out.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="delivery">
        <AccordionTrigger>Delivery</AccordionTrigger>
        <AccordionContent>Standard delivery, three to five working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="payment">
        <AccordionTrigger>Payment</AccordionTrigger>
        <AccordionContent>The card ending in 4242.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
