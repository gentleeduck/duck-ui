import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { CircleCheckIcon } from 'lucide-react'

export default function Alert3() {
  return (
    <Alert className="max-w-xl" variant="success">
      <CircleCheckIcon aria-hidden="true" />
      <AlertTitle>Deployment complete</AlertTitle>
      <AlertDescription>acme.dev is live with the changes from main. The build took 42 seconds.</AlertDescription>
    </Alert>
  )
}
