import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Bold } from 'lucide-react'

export default function Toggle1() {
  return (
    <Toggle aria-label="Toggle bold">
      <Bold aria-hidden="true" />
    </Toggle>
  )
}
