import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { CircleAlertIcon } from 'lucide-react'

export default function Alert5() {
  return (
    <Alert className="max-w-xl" variant="destructive">
      <CircleAlertIcon aria-hidden="true" />
      <AlertTitle>Unable to process your payment</AlertTitle>
      <AlertDescription>
        <p>Your bank declined the charge. Before you try again:</p>
        <ul className="mt-2 list-inside list-disc">
          <li>Check the card number and expiry date</li>
          <li>Make sure the card has enough funds</li>
          <li>Confirm your billing address</li>
        </ul>
      </AlertDescription>
    </Alert>
  )
}
