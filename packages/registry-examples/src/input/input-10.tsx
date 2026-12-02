'use client'

import { MotionInput } from '@gentleduck/registry-ui/input'

export default function Input10() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <MotionInput aria-label="Name" autoComplete="name" index={0} placeholder="Jane Doe" />
      <MotionInput aria-label="Email" autoComplete="email" index={1} placeholder="jane@example.com" type="email" />
      <MotionInput aria-label="Company" autoComplete="organization" index={2} placeholder="Acme Inc." />
    </div>
  )
}
