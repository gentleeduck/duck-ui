import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Italic } from 'lucide-react'

export default function Toggle6() {
  return (
    <Toggle aria-label="Toggle italic" size="lg">
      <Italic aria-hidden="true" />
    </Toggle>
  )
}
