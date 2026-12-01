import { Alert, AlertTitle } from '@gentleduck/registry-ui/alert'
import { Button } from '@gentleduck/registry-ui/button'
import { SparklesIcon } from 'lucide-react'

export default function Alert10() {
  return (
    <Alert className="max-w-xl items-center py-2 [&>svg]:translate-y-0">
      <SparklesIcon aria-hidden="true" />
      <div className="col-start-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <AlertTitle>Version 2.4 is ready to install.</AlertTitle>
        <Button size="sm" variant="outline">
          Update now
        </Button>
      </div>
    </Alert>
  )
}
