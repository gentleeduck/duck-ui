import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge13() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">Build #1043</span>
      <Badge variant="success">Passed</Badge>
    </div>
  )
}
