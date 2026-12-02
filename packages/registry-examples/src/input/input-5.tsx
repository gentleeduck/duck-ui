import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'

export default function Input5() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="input-5-email">Email</Label>
      <Input autoComplete="email" id="input-5-email" placeholder="Email" type="email" />
    </div>
  )
}
