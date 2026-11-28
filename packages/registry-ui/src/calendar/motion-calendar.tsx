'use client'

import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { tapScale } from '@gentleduck/motion/presets/content'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { useMotionContent } from '@gentleduck/motion/use-motion-root'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { CalendarFrame } from './calendar'
import type { ICalendarProps } from './calendar.types'

/** The page buttons and the days scale down a little under a press. */
const TapButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  // Motion's own drag and animation handlers share these names, so the DOM's are left behind.
  ({ onAnimationStart: _, onDrag: _drag, onDragEnd: _end, onDragStart: _start, ...props }, ref) => (
    <m.button {...props} ref={ref} type="button" whileTap={tapScale} />
  ),
)
TapButton.displayName = 'TapButton'

/** Calendar, springing in as it mounts, or with the motion popover or dialog it opens in, its buttons scaling under a press. */
const MotionCalendar = React.forwardRef<HTMLDivElement, ICalendarProps>((props, ref) => {
  const entrance = useMotionPreset(scaleIn, { transition: springBouncy })
  // Springing in again inside one, it fades in twice, and its overshoot past full size overflows the popover's
  // scrolling box for a few frames: a scrollbar flashes, and a popover above its button jumps by the bar's height.
  const { showContent: inOverlay } = useMotionContent()
  return (
    <LazyMotion features={loadDomAnimation}>
      <m.div animate={entrance.animate} initial={inOverlay ? false : entrance.initial} transition={entrance.transition}>
        <CalendarFrame {...props} button={TapButton} ref={ref} />
      </m.div>
    </LazyMotion>
  )
})
MotionCalendar.displayName = 'MotionCalendar'

export { MotionCalendar }
