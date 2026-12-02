import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Bold } from 'lucide-react'

export default function Toggle3() {
  return (
    <Toggle aria-label="Toggle bold" variant={'outline'}>
      <Bold aria-hidden="true" />
    </Toggle>
  )
}
