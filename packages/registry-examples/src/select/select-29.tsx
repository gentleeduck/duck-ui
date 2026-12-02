'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import { Circle, CircleCheck, CircleDashed, CircleX, Eye, Timer } from 'lucide-react'

const STATUSES = [
  { value: 'backlog', label: 'Backlog', icon: CircleDashed },
  { value: 'todo', label: 'Todo', icon: Circle },
  { value: 'in-progress', label: 'In progress', icon: Timer },
  { value: 'in-review', label: 'In review', icon: Eye },
  { value: 'done', label: 'Done', icon: CircleCheck },
  { value: 'cancelled', label: 'Cancelled', icon: CircleX },
]

export default function Select29() {
  return (
    <Select defaultValue="in-progress">
      <SelectTrigger aria-label="Status" className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="[&_[data-slot=select-highlight]]:bg-primary/10 [&_[role=option]:focus]:text-primary">
        {STATUSES.map(({ value, label, icon: Icon }) => (
          <SelectItem key={value} value={value}>
            <span className="flex items-center gap-2">
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
