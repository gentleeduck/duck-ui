import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { Button } from '@gentleduck/registry-ui/button'
import { ClockIcon } from 'lucide-react'

export default function Alert7() {
  return (
    <Alert className="max-w-xl" variant="warning">
      <ClockIcon aria-hidden="true" />
      <AlertTitle>Your trial ends in 3 days</AlertTitle>
      <AlertDescription>
        <p>Upgrade to keep your projects, your team and your custom domain.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm">Upgrade plan</Button>
          <Button size="sm" variant="outline">
            Remind me later
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  )
}
