'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'

const TERMS = [
  {
    heading: 'Your account',
    text: 'You need an account to use the service, and you are responsible for what happens under it.',
  },
  {
    heading: 'Your content',
    text: 'What you upload stays yours. You give us the right to store and show it only so the service works.',
  },
  { heading: 'Fair use', text: 'Do not use the service to send spam, break the law, or get around its limits.' },
  {
    heading: 'Payment',
    text: 'Paid plans are billed each month in advance, and the price shown at checkout is the price you pay.',
  },
  {
    heading: 'Cancelling',
    text: 'Cancel at any time from your settings. The plan runs to the end of the month you paid for.',
  },
  { heading: 'Refunds', text: 'A plan cancelled within fourteen days of its first payment is refunded in full.' },
  {
    heading: 'Changes to the service',
    text: 'Features change over time. We tell you a month ahead before removing one you pay for.',
  },
  { heading: 'Downtime', text: 'We aim to keep the service running, but cannot promise it will never go down.' },
  { heading: 'Your data', text: 'You can export everything you stored at any time, in a format other tools can read.' },
  {
    heading: 'Closing your account',
    text: 'Deleting your account removes your data within thirty days, backups included.',
  },
  {
    heading: 'Our liability',
    text: 'If something goes wrong, we are liable for no more than what you paid us in the last year.',
  },
  {
    heading: 'Changes to these terms',
    text: 'We email you before the terms change. Using the service after that means you accept them.',
  },
]

export default function Drawer9() {
  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>
        <Button variant="outline">Open Right Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Terms of Service</DrawerTitle>
          <DrawerDescription>Scroll through the content below.</DrawerDescription>
        </DrawerHeader>
        <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4">
          {TERMS.map((term, index) => (
            <p className="mb-4 text-sm leading-normal" key={term.heading}>
              <strong>
                {index + 1}. {term.heading}.
              </strong>{' '}
              {term.text}
            </p>
          ))}
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Accept</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button variant="outline">Decline</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
