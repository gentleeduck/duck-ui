'use client'

import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { Label } from '@gentleduck/registry-ui/label'
import { Ellipsis } from 'lucide-react'
import { useState } from 'react'

export default function Checkbox13() {
  const [checked, setChecked] = useState<'indeterminate' | boolean>('indeterminate')

  return (
    <div className="flex items-center gap-2">
      <Checkbox
        checked={checked}
        id="checkbox-13-sync"
        indeterminateIndicator={<Ellipsis aria-hidden="true" className="size-3" />}
        onCheckedChange={() => {
          setChecked((prev) => (prev === false ? 'indeterminate' : prev === 'indeterminate'))
        }}
      />
      <Label htmlFor="checkbox-13-sync">Sync folders</Label>
    </div>
  )
}
