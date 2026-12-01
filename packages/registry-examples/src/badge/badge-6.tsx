import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge6() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">Phone number</span>
      <Badge variant="dashed">Optional</Badge>
    </div>
  )
}
