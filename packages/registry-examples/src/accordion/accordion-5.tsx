import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@gentleduck/registry-ui/accordion'

const SETTINGS = [
  { body: 'Your name, your photo and the email people see.', title: 'Profile' },
  { body: 'What reaches you by email, and what stays in the app.', title: 'Notifications' },
  { body: 'Two-step sign-in, and the devices signed in to your account.', title: 'Security' },
]

export default function Accordion5() {
  return (
    <Accordion className="flex w-87.5 flex-col gap-2" defaultValue="Profile" type="single">
      {SETTINGS.map((setting) => (
        <AccordionItem
          className="rounded-lg border px-4 transition-colors data-[state=open]:bg-muted/50"
          key={setting.title}
          value={setting.title}>
          <AccordionTrigger className="text-muted-foreground hover:text-foreground hover:no-underline data-[state=open]:text-foreground">
            {setting.title}
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">{setting.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
