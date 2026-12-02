import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'

export default function Label3() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Checkbox defaultChecked disabled id="label-3-digest" />
        <Label htmlFor="label-3-digest">Weekly digest</Label>
      </div>
      <Label className="flex items-center gap-2">
        <Switch disabled />
        Beta features
      </Label>
    </div>
  )
}
