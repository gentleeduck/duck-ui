import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

export default function Accordion14() {
  return (
    <Accordion className="w-87.5" defaultValue="orders" type="single">
      <AccordionItem value="orders">
        <AccordionTrigger>Orders</AccordionTrigger>
        <AccordionContent>
          <Accordion className="rounded-lg border bg-muted/40 px-3" type="multiple">
            <AccordionItem value="tracking">
              <AccordionTrigger className="py-3 focus-visible:ring-inset" level={4}>
                Where is my order?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                The email that confirmed it carries a tracking link.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem className="border-b-0" value="changes">
              <AccordionTrigger className="py-3 focus-visible:ring-inset" level={4}>
                Can I change it?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Until it ships, from the order page.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="account">
        <AccordionTrigger>Account</AccordionTrigger>
        <AccordionContent>Your details and saved addresses.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
