'use client'
import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import { useState } from 'react'

export default function Checkbox5() {
  const [checked, setChecked] = useState<'indeterminate' | boolean>('indeterminate')

  return (
    <Checkbox
      aria-label="Select all"
      checked={checked}
      onCheckedChange={() => {
        setChecked((prev) => (prev === false ? 'indeterminate' : prev === 'indeterminate'))
      }}
    />
  )
}
