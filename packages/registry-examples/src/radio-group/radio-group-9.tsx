'use client'

import { MotionRadioGroup, MotionRadioGroupItem } from '@gentleduck/registry-ui/radio-group'

export default function RadioGroup9() {
  return (
    <MotionRadioGroup defaultValue="comfortable">
      <MotionRadioGroupItem value="default">Default</MotionRadioGroupItem>
      <MotionRadioGroupItem value="comfortable">Comfortable</MotionRadioGroupItem>
      <MotionRadioGroupItem value="compact">Compact</MotionRadioGroupItem>
    </MotionRadioGroup>
  )
}
