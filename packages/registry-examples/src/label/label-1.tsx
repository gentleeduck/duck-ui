import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { Label } from '@gentleduck/registry-ui/label'

export default function Label1() {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id="label-1-terms" />
      <Label htmlFor="label-1-terms">Accept terms and conditions</Label>
    </div>
  )
}
