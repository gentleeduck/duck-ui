import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { Gem, Minus } from 'lucide-react'

export default function Checkbox8() {
  return (
    <Checkbox
      aria-label="Premium"
      checkedIndicator={<Gem aria-hidden="true" className="size-3" />}
      indicator={<Minus aria-hidden="true" className="size-3" />}
    />
  )
}
