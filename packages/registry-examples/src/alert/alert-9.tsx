'use client'

import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { Button } from '@gentleduck/registry-ui/button'
import { Field, FieldLabel } from '@gentleduck/registry-ui/field'
import { Input } from '@gentleduck/registry-ui/input'
import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react'
import * as React from 'react'

type Errors = Partial<Record<'email' | 'password', string>>

function validate(data: FormData) {
  const errors: Errors = {}
  if (!/^\S+@\S+\.\S+$/.test(String(data.get('email')))) {
    errors.email = 'Enter an email address, like name@example.com.'
  }
  if (String(data.get('password')).length < 8) {
    errors.password = 'Use 8 or more characters for the password.'
  }
  return errors
}

export default function Alert9() {
  const id = React.useId()
  const [errors, setErrors] = React.useState<Errors | null>(null)
  const problems = Object.entries(errors ?? {})

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors(validate(new FormData(event.currentTarget)))
  }

  function focusField(event: React.MouseEvent<HTMLAnchorElement>, field: string) {
    event.preventDefault()
    document.getElementById(`${id}-${field}`)?.focus()
  }

  return (
    <form className="grid w-full max-w-sm gap-4" noValidate onSubmit={submit}>
      {problems.length > 0 ? (
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>
            Fix {problems.length} {problems.length === 1 ? 'problem' : 'problems'} to continue
          </AlertTitle>
          <AlertDescription>
            <ul className="list-inside list-disc">
              {problems.map(([field, message]) => (
                <li key={field}>
                  <a
                    className="underline underline-offset-4"
                    href={`#${id}-${field}`}
                    id={`${id}-${field}-error`}
                    onClick={(event) => focusField(event, field)}>
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      {errors && problems.length === 0 ? (
        <Alert variant="success">
          <CircleCheckIcon aria-hidden="true" />
          <AlertTitle>Account created</AlertTitle>
          <AlertDescription>We sent a confirmation link to your inbox.</AlertDescription>
        </Alert>
      ) : null}
      <Field>
        <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
        <Input
          aria-describedby={errors?.email ? `${id}-email-error` : undefined}
          aria-invalid={Boolean(errors?.email)}
          autoComplete="email"
          id={`${id}-email`}
          name="email"
          type="email"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
        <Input
          aria-describedby={errors?.password ? `${id}-password-error` : undefined}
          aria-invalid={Boolean(errors?.password)}
          autoComplete="new-password"
          id={`${id}-password`}
          name="password"
          type="password"
        />
      </Field>
      <Button type="submit">Create account</Button>
    </form>
  )
}
