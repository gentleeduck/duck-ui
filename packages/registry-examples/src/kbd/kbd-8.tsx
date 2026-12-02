'use client'

import { KbdGroup, MotionKbd } from '@gentleduck/registry-ui/kbd'

export default function Kbd8() {
  return (
    <div className="flex items-center gap-4">
      <KbdGroup>
        <MotionKbd index={0}>
          <span aria-hidden="true">⌘</span>
          <span className="sr-only">Command</span>
        </MotionKbd>
        <MotionKbd index={1}>K</MotionKbd>
      </KbdGroup>
      <KbdGroup>
        <MotionKbd index={2}>
          <span aria-hidden="true">⌘</span>
          <span className="sr-only">Command</span>
        </MotionKbd>
        <MotionKbd index={3}>
          <span aria-hidden="true">⇧</span>
          <span className="sr-only">Shift</span>
        </MotionKbd>
        <MotionKbd index={4}>P</MotionKbd>
      </KbdGroup>
    </div>
  )
}
