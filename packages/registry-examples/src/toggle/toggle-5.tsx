import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Italic } from 'lucide-react'

export default function Toggle5() {
  return (
    <Toggle aria-label="Toggle italic" size="sm">
      <Italic aria-hidden="true" />
    </Toggle>
  )
}
