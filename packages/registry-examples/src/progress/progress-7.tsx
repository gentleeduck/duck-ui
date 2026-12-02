'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { MotionProgress } from '@gentleduck/registry-ui/progress'
import * as React from 'react'

export default function Progress7() {
  const [step, setStep] = React.useState(2)

  return (
    <div className="flex w-72 flex-col gap-3">
      <MotionProgress aria-label="Setup progress" max={5} min={1} value={step} />
      <div className="flex items-center justify-between text-sm tabular-nums">
        <span>Step {step} of 5</span>
        <Button disabled={step === 5} onClick={() => setStep((s) => Math.min(5, s + 1))} size="sm" variant="outline">
          Next step
        </Button>
      </div>
    </div>
  )
}
