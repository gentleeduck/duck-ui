'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { RadioGroup, RadioGroupItem } from '@gentleduck/registry-ui/radio-group'
import * as React from 'react'

const PLANS: Record<string, string> = { hobby: 'Hobby', pro: 'Pro', team: 'Team' }

export default function RadioGroup5() {
  const [plan, setPlan] = React.useState('pro')
  const [editing, setEditing] = React.useState(false)

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-sm" id="radio-group-5-label">
            Plan
          </span>
          <span className="text-muted-foreground text-sm">Billed on the {PLANS[plan]} plan</span>
        </div>
        <Button onClick={() => setEditing(!editing)} size="sm" variant="outline">
          {editing ? 'Done' : 'Change'}
        </Button>
      </div>
      <RadioGroup
        aria-labelledby="radio-group-5-label"
        onValueChange={(next) => next !== null && setPlan(next)}
        readOnly={!editing}
        value={plan}>
        {Object.entries(PLANS).map(([value, name]) => (
          <RadioGroupItem key={value} value={value}>
            {name}
          </RadioGroupItem>
        ))}
      </RadioGroup>
    </div>
  )
}
