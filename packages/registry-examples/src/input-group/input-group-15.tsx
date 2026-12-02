'use client'

import { InputGroupAddon, InputGroupInput, InputGroupText, MotionInputGroup } from '@gentleduck/registry-ui/input-group'
import { MotionLabel } from '@gentleduck/registry-ui/label'
import { AtSignIcon, GlobeIcon, LockIcon } from 'lucide-react'

export default function InputGroup15() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <MotionLabel htmlFor="input-group-15-email">Email</MotionLabel>
        <MotionInputGroup index={0}>
          <InputGroupAddon>
            <InputGroupText>
              <AtSignIcon aria-hidden="true" />
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="input-group-15-email" placeholder="you@example.com" />
        </MotionInputGroup>
      </div>
      <div className="flex flex-col gap-1.5">
        <MotionLabel htmlFor="input-group-15-website">Website</MotionLabel>
        <MotionInputGroup index={1}>
          <InputGroupAddon>
            <InputGroupText>
              <GlobeIcon aria-hidden="true" />
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="input-group-15-website" placeholder="https://example.com" />
        </MotionInputGroup>
      </div>
      <div className="flex flex-col gap-1.5">
        <MotionLabel htmlFor="input-group-15-password">Password</MotionLabel>
        <MotionInputGroup index={2}>
          <InputGroupAddon>
            <InputGroupText>
              <LockIcon aria-hidden="true" />
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="input-group-15-password" type="password" placeholder="Enter password" />
        </MotionInputGroup>
      </div>
    </div>
  )
}
