import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { CircleCheckIcon, RefreshCwIcon } from 'lucide-react'

export default function Alert6() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <Alert>
        <CircleCheckIcon aria-hidden="true" />
        <AlertTitle>Saved to drafts</AlertTitle>
      </Alert>
      <Alert>
        <RefreshCwIcon aria-hidden="true" />
        <AlertDescription>Changes sync to your other devices within a few seconds.</AlertDescription>
      </Alert>
      <Alert>
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>The dashboard is read-only on Sunday from 02:00 to 03:00 UTC.</AlertDescription>
      </Alert>
    </div>
  )
}
