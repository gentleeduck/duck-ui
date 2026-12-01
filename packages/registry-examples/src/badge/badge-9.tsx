import { Badge } from '@gentleduck/registry-ui/badge'

export default function Badge9() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="destructive-soft">Overdue</Badge>
        <Badge variant="warning-soft">Low stock</Badge>
        <Badge variant="success-soft">Paid</Badge>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge size="sm">Small</Badge>
        <Badge>Default</Badge>
        <Badge size="lg">Large</Badge>
      </div>
    </div>
  )
}
