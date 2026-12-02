import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'

export default function Input7() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="input-7-email">Email</Label>
        <Input
          autoComplete="email"
          type="email"
          aria-describedby="input-7-email-error"
          aria-invalid="true"
          defaultValue="duck@"
          id="input-7-email"
        />
        <p className="text-destructive text-sm" id="input-7-email-error">
          Enter the whole address.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-7-password">Password</Label>
        <Input
          autoComplete="new-password"
          aria-describedby="input-7-password-hint"
          data-warning
          defaultValue="quackquack"
          id="input-7-password"
          type="password"
        />
        <p
          className="text-[color-mix(in_oklab,var(--warning)_70%,black)] text-sm dark:text-warning"
          id="input-7-password-hint">
          This password is allowed, but easy to guess.
        </p>
      </div>
    </div>
  )
}
