import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'

export default function Label2() {
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="label-2-email">Email</Label>
      <Input autoComplete="email" id="label-2-email" placeholder="you@example.com" type="email" />
    </div>
  )
}
