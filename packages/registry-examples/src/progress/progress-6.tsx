'use client'

import { MotionProgress } from '@gentleduck/registry-ui/progress'
import * as React from 'react'

export default function Progress6() {
  const [progress, setProgress] = React.useState(13)

  React.useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 500)
    return () => clearTimeout(timer)
  }, [])

  return <MotionProgress aria-label="Loading progress" className="w-[60%]" value={progress} />
}
