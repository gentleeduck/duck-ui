import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { TerminalIcon } from 'lucide-react'

export default function Alert1() {
  return (
    <Alert className="max-w-xl">
      <TerminalIcon aria-hidden="true" />
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>You can add components to your app using the CLI.</AlertDescription>
    </Alert>
  )
}
