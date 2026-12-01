'use client'
import { Checkbox, type CheckedState } from '@gentleduck/registry-ui/checkbox'
import { useState } from 'react'

export default function Checkbox3() {
  const [checked, setChecked] = useState<CheckedState>(false)

  return <Checkbox aria-label="Accept the terms" checked={checked} onCheckedChange={setChecked} />
}
