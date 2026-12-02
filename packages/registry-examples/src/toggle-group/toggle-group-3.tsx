import { ToggleGroup, ToggleGroupItem } from '@gentleduck/registry-ui/toggle-group'
import { Bold, Italic, Underline } from 'lucide-react'

export default function ToggleGroup3() {
  return (
    <ToggleGroup aria-label="Text style" type="single" variant="outline">
      <ToggleGroupItem aria-label="Toggle bold" value="bold">
        <Bold aria-hidden="true" className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Toggle italic" value="italic">
        <Italic aria-hidden="true" className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Toggle underline" value="underline">
        <Underline aria-hidden="true" className="h-4 w-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
