'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@gentleduck/registry-ui/field'
import { RadioGroup, RadioGroupItem } from '@gentleduck/registry-ui/radio-group'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const plans = [
  { description: 'Best for trying things out.', id: 'free', title: 'Free' },
  { description: 'Great for growing teams.', id: 'pro', title: 'Pro' },
  { description: 'Advanced governance and controls.', id: 'enterprise', title: 'Enterprise' },
] as const

const formSchema = z.object({
  plan: z.enum(['free', 'pro', 'enterprise'], {
    error: 'You need to select a plan.',
  }),
})

type FormValues = z.infer<typeof formSchema>

export default function FormRhfRadiogroup() {
  const form = useForm<FormValues>({
    defaultValues: { plan: 'free' },
    resolver: zodResolver(formSchema),
  })

  function onSubmit(values: FormValues) {
    toast.success('Plan updated', {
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
          name="plan"
          render={({ field, fieldState }) => (
            <FieldSet>
              <FieldLegend>Plan</FieldLegend>
              <FieldDescription>You can upgrade or downgrade your plan at any time.</FieldDescription>
              <RadioGroup name={field.name} onValueChange={field.onChange} value={field.value}>
                {plans.map((plan) => (
                  <FieldLabel htmlFor={`form-rhf-radiogroup-${plan.id}`} key={plan.id}>
                    <Field data-invalid={fieldState.invalid} orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>{plan.title}</FieldTitle>
                        <FieldDescription>{plan.description}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        aria-invalid={fieldState.invalid}
                        id={`form-rhf-radiogroup-${plan.id}`}
                        value={plan.id}
                      />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              {fieldState.invalid && fieldState.error && <FieldError errors={[fieldState.error]} />}
            </FieldSet>
          )}
        />
      </FieldGroup>

      <Button type="submit">Submit</Button>
    </form>
  )
}
