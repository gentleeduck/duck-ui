import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Underline } from 'lucide-react'

export default function Toggle7() {
  return (
    <Toggle aria-label="Toggle underline" disabled>
      <Underline aria-hidden="true" />
    </Toggle>
  )
}
