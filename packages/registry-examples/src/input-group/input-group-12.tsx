import { InputGroup, InputGroupAddon, InputGroupInput } from '@gentleduck/registry-ui/input-group'
import { AtSign } from 'lucide-react'

export default function InputGroup12() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <InputGroup>
        <InputGroupInput
          aria-describedby="input-group-12-error"
          aria-invalid="true"
          aria-label="Handle"
          defaultValue="mill pond"
        />
        <InputGroupAddon>
          <AtSign aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <p className="text-destructive text-sm" id="input-group-12-error">
        A handle has no spaces.
      </p>
    </div>
  )
}
