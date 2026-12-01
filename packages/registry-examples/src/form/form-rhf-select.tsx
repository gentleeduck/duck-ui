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
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const formSchema = z.object({
  language: z.enum(['auto', 'en', 'es'], {
    error: 'Please select a language.',
  }),
})

type FormValues = z.infer<typeof formSchema>

export default function FormRhfSelect() {
  const form = useForm<FormValues>({
    defaultValues: { language: 'auto' },
    resolver: zodResolver(formSchema),
  })

  function onSubmit(values: FormValues) {
    toast.success('Language updated', {
      description: (
        <pre className="mt-2 max-w-120 overflow-x-auto rounded-md border bg-muted p-4 text-xs">
          {JSON.stringify(values, null, 2)}
        </pre>
      ),
    })
  }

  return (
    <form className="w-full max-w-xl space-y-6" noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          control={form.control}
          name="language"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} orientation="responsive">
              <FieldContent>
                <FieldLabel htmlFor="form-rhf-select-language">Spoken Language</FieldLabel>
                <FieldDescription>For best results, select the language you speak.</FieldDescription>
                {fieldState.invalid && fieldState.error && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
              <Select name={field.name} onValueChange={field.onChange} value={field.value}>
                <SelectTrigger aria-invalid={fieldState.invalid} className="min-w-30" id="form-rhf-select-language">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                  <SelectItem value="auto">Auto</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit">Submit</Button>
    </form>
  )
}
