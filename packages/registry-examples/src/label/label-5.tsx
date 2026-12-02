import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Label } from '@gentleduck/registry-ui/label'

export default function Label5() {
  return (
    <DirectionProvider dir="rtl">
      <div className="flex items-center gap-2">
        <Checkbox id="label-5-terms" />
        <Label htmlFor="label-5-terms">أوافق على الشروط والأحكام</Label>
      </div>
    </DirectionProvider>
  )
}
