import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge4() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">Build #1042</span>
      <Badge variant="destructive">Failed</Badge>
    </div>
  )
}
