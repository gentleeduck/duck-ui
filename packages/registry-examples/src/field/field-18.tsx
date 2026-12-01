'use client'

import { MotionButton } from '@gentleduck/registry-ui/button'
import {
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  MotionField,
  MotionFieldGroup,
} from '@gentleduck/registry-ui/field'
import { Input } from '@gentleduck/registry-ui/input'

export default function Field18() {
  return (
    <div className="w-full max-w-md">
      <form onSubmit={(event) => event.preventDefault()}>
        <MotionFieldGroup>
          <FieldSet>
            <FieldLegend>Contact Info</FieldLegend>
            <FieldDescription>We will use this to reach you</FieldDescription>
            <MotionField index={0}>
              <FieldLabel htmlFor="field-18-name">Full name</FieldLabel>
              <Input id="field-18-name" placeholder="Jane Doe" />
            </MotionField>
            <MotionField index={1}>
              <FieldLabel htmlFor="field-18-email">Email</FieldLabel>
              <Input autoComplete="email" id="field-18-email" type="email" placeholder="jane@example.com" />
            </MotionField>
            <MotionField index={2}>
              <FieldLabel htmlFor="field-18-phone">Phone</FieldLabel>
              <Input id="field-18-phone" type="tel" placeholder="+1 (555) 000-0000" />
              <FieldDescription>Optional, for urgent inquiries only.</FieldDescription>
            </MotionField>
          </FieldSet>
          <MotionField index={3} orientation="horizontal">
            <MotionButton type="submit">Submit</MotionButton>
            <MotionButton type="button" variant="outline">
              Cancel
            </MotionButton>
          </MotionField>
        </MotionFieldGroup>
      </form>
    </div>
  )
}
