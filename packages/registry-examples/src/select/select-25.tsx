'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import { Building2, User, Users } from 'lucide-react'

const PLANS = [
  { value: 'personal', label: 'Personal', description: 'One seat, for your own projects.', icon: User },
  { value: 'team', label: 'Team', description: 'Up to ten seats and shared billing.', icon: Users },
  {
    value: 'enterprise',
    label: 'Enterprise',
    description: 'Single sign-on, audit logs and a contract.',
    icon: Building2,
  },
]

export default function Select25() {
  return (
    <Select defaultValue="team">
      <SelectTrigger aria-label="Plan" className="w-56">
        <SelectValue placeholder="Choose a plan">
          {([value]) => {
            const plan = PLANS.find((item) => item.value === value)
            return (
              plan && (
                <span className="flex items-center gap-2">
                  <plan.icon aria-hidden="true" className="size-4 text-muted-foreground" />
                  {plan.label}
                </span>
              )
            )
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="w-72">
        {PLANS.map(({ value, label, description, icon: Icon }) => (
          <SelectItem key={value} textValue={label} value={value}>
            <span className="flex items-start gap-2 py-0.5">
              <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span className="grid gap-0.5">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground text-xs">{description}</span>
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
