'use client'

import { MotionAspectRatio } from '@gentleduck/registry-ui/aspect-ratio'

export default function AspectRatio5() {
  return (
    <MotionAspectRatio className="rounded-lg bg-muted" ratio={16 / 9}>
      <img
        alt="A road through yellow autumn trees toward snow-capped mountains"
        className="dark:grayscale"
        src="https://plus.unsplash.com/premium_photo-1672116453000-c31b150f48ef?q=80&w=1170&auto=format&fit=crop"
      />
    </MotionAspectRatio>
  )
}
