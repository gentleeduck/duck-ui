import { Button } from '@gentleduck/registry-ui/button'
import { Plus } from 'lucide-react'

export default function Button10() {
  return (
    <Button variant="dashed" icon={<Plus aria-hidden="true" />}>
      Add section
    </Button>
  )
}
