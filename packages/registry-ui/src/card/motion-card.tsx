'use client'

import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import type { MotionConflictKeys } from '../_internal/motion-shell'
import { Card, CardContent, CardFooter, CardHeader } from './card'

type IPartProps = Omit<React.HTMLAttributes<HTMLDivElement>, MotionConflictKeys>

// Each part animates itself rather than a wrapper around it, so the classes it is given size it in its parent.
const AnimatedCard = m.create(Card)
const AnimatedCardHeader = m.create(CardHeader)
const AnimatedCardContent = m.create(CardContent)
const AnimatedCardFooter = m.create(CardFooter)

const MotionCard = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentPropsWithoutRef<typeof Card>, MotionConflictKeys>
>((props, ref) => {
  const content = useMotionPreset(scaleIn, { transition: springBouncy })
  return (
    <LazyMotion features={loadDomAnimation}>
      <AnimatedCard
        ref={ref}
        initial={content.initial}
        animate={content.animate}
        transition={content.transition}
        {...props}
      />
    </LazyMotion>
  )
})
MotionCard.displayName = 'MotionCard'

const MotionCardHeader = React.forwardRef<HTMLDivElement, IPartProps>((props, ref) => {
  const content = useMotionPreset(scaleIn, { transition: springBouncy, delay: 0.05 })
  return (
    <LazyMotion features={loadDomAnimation}>
      <AnimatedCardHeader
        ref={ref}
        initial={content.initial}
        animate={content.animate}
        transition={content.transition}
        {...props}
      />
    </LazyMotion>
  )
})
MotionCardHeader.displayName = 'MotionCardHeader'

const MotionCardContent = React.forwardRef<HTMLDivElement, IPartProps>((props, ref) => {
  const content = useMotionPreset(scaleIn, { transition: springBouncy, delay: 0.1 })
  return (
    <LazyMotion features={loadDomAnimation}>
      <AnimatedCardContent
        ref={ref}
        initial={content.initial}
        animate={content.animate}
        transition={content.transition}
        {...props}
      />
    </LazyMotion>
  )
})
MotionCardContent.displayName = 'MotionCardContent'

const MotionCardFooter = React.forwardRef<HTMLDivElement, IPartProps>((props, ref) => {
  const content = useMotionPreset(scaleIn, { transition: springBouncy, delay: 0.15 })
  return (
    <LazyMotion features={loadDomAnimation}>
      <AnimatedCardFooter
        ref={ref}
        initial={content.initial}
        animate={content.animate}
        transition={content.transition}
        {...props}
      />
    </LazyMotion>
  )
})
MotionCardFooter.displayName = 'MotionCardFooter'

export { MotionCard, MotionCardContent, MotionCardFooter, MotionCardHeader }
