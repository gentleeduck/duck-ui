'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@gentleduck/registry-ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@gentleduck/registry-ui/input-group'
import { useForm } from '@tanstack/react-form'
import { XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

const formSchema = z.object({
  emails: z
    .array(
      z.object({
        address: z.string().email('Enter a valid email address.'),
      }),
    )
    .min(1, 'Add at least one email address.')
    .max(5, 'You can add up to 5 email addresses.'),
})

export default function FormTanstackArray() {
  const form = useForm({
    defaultValues: {
      emails: [{ address: '' }],
    },
    onSubmit: async ({ value }) => {
      toast.success('Email list saved', {
        description: (
          <pre className="mt-2 max-w-140 overflow-x-auto rounded-md border bg-muted p-4 text-xs">
            {JSON.stringify(value, null, 2)}
          </pre>
        ),
      })
    },
    validators: {
      onSubmit: formSchema,
    },
  })

  return (
    <form
      className="w-full max-w-2xl space-y-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}>
      <form.Field name="emails" mode="array">
        {(field) => (
          <FieldSet className="gap-4">
            <FieldLegend variant="label">Email Addresses</FieldLegend>
            <FieldDescription>Add up to 5 email addresses where we can contact you.</FieldDescription>

            <FieldGroup className="gap-4">
              {field.state.value.map((_, index) => (
                <form.Field
                  name={`emails[${index}].address`}
                  // biome-ignore lint/suspicious/noArrayIndexKey: dynamic form array items have no stable ID
                  key={index}>
                  {(subField) => {
                    const isSubFieldInvalid = subField.state.meta.isTouched && !subField.state.meta.isValid
                    return (
                      <Field orientation="horizontal" data-invalid={isSubFieldInvalid}>
                        <FieldContent>
                          <InputGroup>
                            <InputGroupInput
                              aria-label={`Email ${index + 1}`}
                              id={`form-tanstack-array-email-${index}`}
                              name={subField.name}
                              value={subField.state.value}
                              onBlur={subField.handleBlur}
                              onChange={(event) => subField.handleChange(event.target.value)}
                              aria-invalid={isSubFieldInvalid}
                              autoComplete="email"
                              placeholder="name@example.com"
                              type="email"
                            />
                            {field.state.value.length > 1 && (
                              <InputGroupAddon align="inline-end">
                                <InputGroupButton
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  onClick={() => field.removeValue(index)}
                                  aria-label={`Remove email ${index + 1}`}>
                                  <XIcon aria-hidden="true" />
                                </InputGroupButton>
                              </InputGroupAddon>
                            )}
                          </InputGroup>
                          {isSubFieldInvalid && <FieldError errors={subField.state.meta.errors} />}
                        </FieldContent>
                      </Field>
                    )
                  }}
                </form.Field>
              ))}
            </FieldGroup>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => field.pushValue({ address: '' })}
                disabled={field.state.value.length >= 5}>
                Add Email Address
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </FieldSet>
        )}
      </form.Field>
    </form>
  )
}
