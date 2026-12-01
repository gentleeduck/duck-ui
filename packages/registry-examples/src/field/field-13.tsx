import { Button } from '@gentleduck/registry-ui/button'
import { Field, FieldGroup, FieldLabel, FieldSeparator } from '@gentleduck/registry-ui/field'
import { Input } from '@gentleduck/registry-ui/input'

export default function Field13() {
  return (
    <div className="w-full max-w-sm">
      <FieldGroup>
        <Field>
          <Button variant="outline">Continue with a passkey</Button>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <FieldLabel htmlFor="field-13-email">Email</FieldLabel>
          <Input autoComplete="email" id="field-13-email" placeholder="you@example.com" type="email" />
        </Field>
        <Field>
          <Button>Sign in</Button>
        </Field>
      </FieldGroup>
    </div>
  )
}
