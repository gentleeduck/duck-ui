import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge5() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">API key</span>
      <Badge variant="warning">Expires in 3 days</Badge>
    </div>
  )
}
