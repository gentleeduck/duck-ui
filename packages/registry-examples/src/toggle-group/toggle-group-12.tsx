import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { ToggleGroup, ToggleGroupItem } from '@gentleduck/registry-ui/toggle-group'
import { Bold, Italic, Underline } from 'lucide-react'

export default function ToggleGroup12() {
  return (
    <DirectionProvider dir="rtl">
      <ToggleGroup aria-label="تنسيق النص" type="multiple" variant="outline">
        <ToggleGroupItem aria-label="غامق" value="bold">
          <Bold aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="مائل" value="italic">
          <Italic aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="تسطير" value="underline">
          <Underline aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
    </DirectionProvider>
  )
}
