'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@gentleduck/registry-ui/field'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const tasks = [
  { id: 'recents', label: 'Recents' },
  { id: 'home', label: 'Home' },
  { id: 'applications', label: 'Applications' },
] as const

const formSchema = z.object({
  tasks: z.array(z.string()).min(1, 'You have to select at least one item.'),
})

type FormValues = z.infer<typeof formSchema>

export default function FormRhfCheckbox() {
  const form = useForm<FormValues>({
    defaultValues: { tasks: ['recents'] },
    resolver: zodResolver(formSchema),
  })

  function onSubmit(values: FormValues) {
    toast.success('Sidebar preferences saved', {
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
          name="tasks"
          render={({ field, fieldState }) => (
            <FieldSet>
              <FieldLegend variant="label">Tasks</FieldLegend>
              <FieldDescription>Get notified when tasks you&apos;ve created have updates.</FieldDescription>
              <FieldGroup data-slot="checkbox-group">
                {tasks.map((task) => (
                  <Field data-invalid={fieldState.invalid} key={task.id} orientation="horizontal">
                    <Checkbox
                      aria-invalid={fieldState.invalid}
                      checked={field.value.includes(task.id)}
                      id={`form-rhf-checkbox-${task.id}`}
                      name={field.name}
                      onCheckedChange={(checked) =>
                        field.onChange(
                          checked ? [...field.value, task.id] : field.value.filter((value) => value !== task.id),
                        )
                      }
                    />
                    <FieldLabel className="font-normal" htmlFor={`form-rhf-checkbox-${task.id}`}>
                      {task.label}
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
              {fieldState.invalid && fieldState.error && <FieldError errors={[fieldState.error]} />}
            </FieldSet>
          )}
        />
      </FieldGroup>

      <Button type="submit">Submit</Button>
    </form>
  )
}
