import { ButtonGroup, ButtonGroupText } from '@gentleduck/registry-ui/button-group'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@gentleduck/registry-ui/input-group'
import { Label } from '@gentleduck/registry-ui/label'
import { SendIcon } from 'lucide-react'

export default function InputGroup10() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <ButtonGroup>
        <ButtonGroupText asChild>
          <Label htmlFor="input-group-10-endpoint">api/v1/</Label>
        </ButtonGroupText>
        <InputGroup>
          <InputGroupInput id="input-group-10-endpoint" />
          <InputGroupAddon align="inline-end">
            <SendIcon aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>
      </ButtonGroup>
    </div>
  )
}
