import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { TriangleAlertIcon } from 'lucide-react'

export default function Alert4() {
  return (
    <Alert className="max-w-xl" variant="warning">
      <TriangleAlertIcon aria-hidden="true" />
      <AlertTitle>Storage almost full</AlertTitle>
      <AlertDescription>
        You have used 9.2 GB of your 10 GB. When it is full, new uploads stop until you free up space.
      </AlertDescription>
    </Alert>
  )
}
