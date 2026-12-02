'use client'

import { MotionInput } from '@gentleduck/registry-ui/input'
import { MotionLabel } from '@gentleduck/registry-ui/label'

export default function Label6() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <MotionLabel htmlFor="label-6-name" index={0}>
          Full name
        </MotionLabel>
        <MotionInput id="label-6-name" placeholder="Jane Doe" index={0} />
      </div>
      <div className="flex flex-col gap-1.5">
        <MotionLabel htmlFor="label-6-email" index={1}>
          Email address
        </MotionLabel>
        <MotionInput id="label-6-email" type="email" placeholder="jane@example.com" index={1} />
      </div>
    </div>
  )
}
