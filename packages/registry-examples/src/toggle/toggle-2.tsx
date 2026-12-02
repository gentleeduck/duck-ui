import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Italic } from 'lucide-react'

export default function Toggle2() {
  return (
    <Toggle aria-label="Toggle italic">
      <Italic aria-hidden="true" />
    </Toggle>
  )
}
