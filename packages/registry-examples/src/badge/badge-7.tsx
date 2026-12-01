import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge7() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">@gentleduck/primitives</span>
      <Badge variant="outline">v2.4.0</Badge>
    </div>
  )
}
