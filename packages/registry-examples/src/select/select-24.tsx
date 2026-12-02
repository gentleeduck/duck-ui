'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@gentleduck/registry-ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import * as React from 'react'

export default function Select24() {
  const [plan, setPlan] = React.useState('')
  const [submitted, setSubmitted] = React.useState(false)
  const invalid = submitted && !plan

  return (
    <form
      className="grid w-full max-w-xs gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}>
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor="select-24-plan">Plan</FieldLabel>
        <Select name="plan" onValueChange={setPlan} required value={plan}>
          <SelectTrigger
            aria-describedby={invalid ? 'select-24-help select-24-error' : 'select-24-help'}
            aria-invalid={invalid}
            className="w-full"
            id="select-24-plan">
            <SelectValue placeholder="Choose a plan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hobby">Hobby</SelectItem>
            <SelectItem value="pro">Pro</SelectItem>
            <SelectItem value="team">Team</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription id="select-24-help">You can change plans at any time.</FieldDescription>
        {invalid && <FieldError id="select-24-error">Choose a plan to continue.</FieldError>}
      </Field>
      <Button className="justify-self-start" type="submit">
        Continue
      </Button>
    </form>
  )
}
