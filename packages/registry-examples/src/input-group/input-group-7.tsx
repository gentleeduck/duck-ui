import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@gentleduck/registry-ui/input-group'
import { Loader } from 'lucide-react'

function Spinner() {
  return <Loader aria-label="Loading" className="size-4 animate-spin motion-reduce:animate-none" role="status" />
}

export default function InputGroup7() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup data-disabled>
        <InputGroupInput aria-label="Asset upload" disabled placeholder="Uploading assets…" />
        <InputGroupAddon align="inline-end">
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup data-disabled>
        <InputGroupInput aria-label="Server connection" disabled placeholder="Connecting to server…" />
        <InputGroupAddon>
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup data-disabled>
        <InputGroupInput aria-label="Change sync" disabled placeholder="Syncing changes…" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>Syncing…</InputGroupText>
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup data-disabled>
        <InputGroupInput aria-label="Configuration check" disabled placeholder="Validating configuration…" />
        <InputGroupAddon>
          <Spinner />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupText className="text-muted-foreground">Almost done…</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
