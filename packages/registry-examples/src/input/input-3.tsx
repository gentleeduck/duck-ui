import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'

export default function Input3() {
  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label htmlFor="input-3-picture">Picture</Label>
      <Input id="input-3-picture" type="file" />
    </div>
  )
}
