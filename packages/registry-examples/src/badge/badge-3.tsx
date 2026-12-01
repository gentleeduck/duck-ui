import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge3() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">Quarterly report</span>
      <Badge variant="secondary">Draft</Badge>
    </div>
  )
}
