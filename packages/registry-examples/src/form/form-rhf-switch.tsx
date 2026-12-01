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
import { Switch } from '@gentleduck/registry-ui/switch'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const formSchema = z.object({
  twoFactor: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

export default function FormRhfSwitch() {
  const form = useForm<FormValues>({
    defaultValues: { twoFactor: true },
    resolver: zodResolver(formSchema),
  })

  function onSubmit(values: FormValues) {
    toast.success('Security settings updated', {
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
          name="twoFactor"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="form-rhf-switch-two-factor">Multi-factor authentication</FieldLabel>
                <FieldDescription>Enable multi-factor authentication to secure your account.</FieldDescription>
                {fieldState.invalid && fieldState.error && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
              <Switch
                aria-invalid={fieldState.invalid}
                checked={field.value}
                id="form-rhf-switch-two-factor"
                name={field.name}
                onCheckedChange={field.onChange}
              />
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit">Submit</Button>
    </form>
  )
}
