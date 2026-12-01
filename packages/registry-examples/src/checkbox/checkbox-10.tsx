'use client'

import { MotionCheckboxGroup } from '@gentleduck/registry-ui/checkbox'

export default function Checkbox10() {
  return (
    <MotionCheckboxGroup
      subtasks={[
        { checked: true, id: 'checkbox-10-design', title: 'Design the page' },
        { id: 'checkbox-10-build', title: 'Build it' },
        { id: 'checkbox-10-ship', title: 'Ship it' },
      ]}
    />
  )
}
