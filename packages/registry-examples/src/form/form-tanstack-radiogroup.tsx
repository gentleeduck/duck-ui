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
import { useForm } from '@tanstack/react-form'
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

function isPlan(value: string): value is FormValues['plan'] {
  return value === 'free' || value === 'pro' || value === 'enterprise'
}

export default function FormTanstackRadioGroup() {
  const defaultValues: FormValues = {
    plan: 'free',
  }

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      toast.success('Plan updated', {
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
        <form.Field name="plan">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <FieldSet>
                <FieldLegend>Plan</FieldLegend>
                <FieldDescription>You can upgrade or downgrade your plan at any time.</FieldDescription>
                <RadioGroup
                  name={field.name}
                  value={field.state.value}
                  onValueChange={(nextValue) => {
                    if (nextValue !== null && isPlan(nextValue)) {
                      field.handleChange(nextValue)
                    }
                  }}>
                  {plans.map((plan) => (
                    <FieldLabel key={plan.id} htmlFor={`form-tanstack-radiogroup-${plan.id}`}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <FieldContent>
                          <FieldTitle>{plan.title}</FieldTitle>
                          <FieldDescription>{plan.description}</FieldDescription>
                        </FieldContent>
                        <RadioGroupItem
                          value={plan.id}
                          id={`form-tanstack-radiogroup-${plan.id}`}
                          aria-invalid={isInvalid}
                        />
                      </Field>
                    </FieldLabel>
                  ))}
                </RadioGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </FieldSet>
            )
          }}
        </form.Field>
      </FieldGroup>

      <Button type="submit">Submit</Button>
    </form>
  )
}
