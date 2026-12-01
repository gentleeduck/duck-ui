'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@gentleduck/registry-ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import { useForm } from '@tanstack/react-form'
import { toast } from 'sonner'
import { z } from 'zod'

const formSchema = z.object({
  language: z.enum(['auto', 'en', 'es'], {
    error: 'Please select a language.',
  }),
})

type FormValues = z.infer<typeof formSchema>

function isLanguage(value: string): value is FormValues['language'] {
  return value === 'auto' || value === 'en' || value === 'es'
}

export default function FormTanstackSelect() {
  const defaultValues: FormValues = {
    language: 'auto',
  }

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      toast.success('Language updated', {
        description: (
          <pre className="mt-2 max-w-120 overflow-x-auto rounded-md border bg-muted p-4 text-xs">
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
      className="w-full max-w-xl space-y-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}>
      <FieldGroup>
        <form.Field name="language">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field orientation="responsive" data-invalid={isInvalid}>
                <FieldContent>
                  <FieldLabel htmlFor="form-tanstack-select-language">Spoken Language</FieldLabel>
                  <FieldDescription>For best results, select the language you speak.</FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </FieldContent>
                <Select
                  name={field.name}
                  value={field.state.value}
                  onValueChange={(nextValue) => {
                    if (isLanguage(nextValue)) {
                      field.handleChange(nextValue)
                    }
                  }}>
                  <SelectTrigger id="form-tanstack-select-language" aria-invalid={isInvalid} className="min-w-30">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent position="item-aligned">
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )
          }}
        </form.Field>
      </FieldGroup>

      <Button type="submit">Submit</Button>
    </form>
  )
}
