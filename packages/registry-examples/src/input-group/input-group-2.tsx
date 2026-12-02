import { InputGroup, InputGroupAddon, InputGroupInput } from '@gentleduck/registry-ui/input-group'
import { AtSignIcon, CheckCircleIcon, GlobeIcon, LinkIcon, PackageIcon, PhoneIcon } from 'lucide-react'

export default function InputGroup2() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <InputGroup>
        <InputGroupInput aria-label="Phone number" placeholder="+1 (555) 000-0000" type="tel" />
        <InputGroupAddon>
          <PhoneIcon aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Tracking number" placeholder="Enter tracking number" />
        <InputGroupAddon>
          <PackageIcon aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Domain" placeholder="Look up domain" />
        <InputGroupAddon>
          <GlobeIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <CheckCircleIcon aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Username" placeholder="username" />
        <InputGroupAddon>
          <AtSignIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <LinkIcon aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
