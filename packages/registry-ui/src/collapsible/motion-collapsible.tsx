'use client'

import { useDuckReducedMotion } from '@gentleduck/motion'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { heightAuto } from '@gentleduck/motion/presets/height-auto'
import { tweenExpand, tweenInstant } from '@gentleduck/motion/transitions/tweens'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { useCollapsible, useForwardedRef } from './collapsible'

const opened = { ...heightAuto.open, position: 'static' } as const
// Out of the flow once it has shut, so the gap of a flex parent does not stay open under it.
const shut = { ...heightAuto.closed, transitionEnd: { position: 'absolute' } } as const

const MotionCollapsibleContent = React.forwardRef<
  HTMLElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'>
>(({ children, className, style, ...props }, ref) => {
  const { open, contentId, contentRef } = useCollapsible()
  const contentRefs = useForwardedRef(contentRef, ref)
  const reduced = useDuckReducedMotion()

  return (
    <LazyMotion features={loadDomAnimation}>
      <m.section
        animate={open ? opened : shut}
        initial={false}
        transition={reduced ? tweenInstant : tweenExpand}
        style={{ ...style, overflow: 'hidden' }}
        aria-hidden={!open}
        data-open={open}
        inert={!open || undefined}
        data-slot="collapsible-content"
        id={contentId}
        ref={contentRefs}
        {...props}>
        <div className={className}>{children}</div>
      </m.section>
    </LazyMotion>
  )
})
MotionCollapsibleContent.displayName = 'MotionCollapsibleContent'

export { MotionCollapsibleContent }
