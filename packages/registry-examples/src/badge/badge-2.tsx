import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge2() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">Dark mode</span>
      <Badge>New</Badge>
    </div>
  )
}
