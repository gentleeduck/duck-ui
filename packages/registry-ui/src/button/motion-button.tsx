'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDuckReducedMotion } from '@gentleduck/motion'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { contentTransition, spinIn, tapScale } from '@gentleduck/motion/presets/content'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { tweenInstant } from '@gentleduck/motion/transitions/tweens'
import { Slot } from '@gentleduck/primitives/slot'
import { Loader } from 'lucide-react'
import { AnimatePresence, LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { holdChild, stopClick } from './button'
import { buttonVariants } from './button.constants'
import type { ButtonProps } from './button.types'

const TAP_PRESET = { tap: true, transition: springBouncy }

const MotionButton = React.forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'>
>(
  (
    {
      children,
      variant = 'default',
      size = 'default',
      asChild,
      className,
      loading,
      isCollapsed,
      icon,
      secondIcon,
      type = 'button',
      disabled,
      ...props
    },
    ref,
  ) => {
    const content = useMotionPreset(scaleIn, TAP_PRESET)
    const reduced = useDuckReducedMotion()
    const isDisabled = Boolean(loading) || Boolean(disabled)
    const animateState = isDisabled
      ? { ...(content.animate as Record<string, unknown>), opacity: 0.5 }
      : content.animate

    if (asChild) {
      return (
        <LazyMotion features={loadDomAnimation}>
          <m.span
            initial={content.initial}
            animate={content.animate}
            whileTap={isDisabled ? undefined : tapScale}
            transition={content.transition}
            className={cn('inline-flex', isDisabled && 'cursor-not-allowed [&>*]:pointer-events-none')}
            // The child takes no pointer while disabled, so a click lands here.
            onClickCapture={isDisabled ? stopClick : undefined}>
            <Slot
              data-slot="button"
              {...(props as React.HTMLAttributes<HTMLElement>)}
              aria-busy={loading ? true : undefined}
              aria-disabled={isDisabled ? true : props['aria-disabled']}
              className={cn(buttonVariants({ className, size: isCollapsed ? 'icon' : size, variant }))}
              onClickCapture={isDisabled ? stopClick : props.onClickCapture}
              ref={ref as React.Ref<HTMLElement>}>
              {isDisabled ? holdChild(children, Boolean(loading)) : children}
            </Slot>
          </m.span>
        </LazyMotion>
      )
    }

    return (
      <LazyMotion features={loadDomAnimation}>
        <m.button
          data-slot="button"
          initial={content.initial}
          animate={animateState}
          whileTap={isDisabled ? undefined : tapScale}
          transition={content.transition}
          {...props}
          aria-busy={loading ? true : undefined}
          aria-disabled={loading ? true : props['aria-disabled']}
          className={cn(buttonVariants({ className, size: isCollapsed ? 'icon' : size, variant }), 'overflow-hidden')}
          disabled={disabled}
          onClickCapture={loading ? stopClick : props.onClickCapture}
          ref={ref}
          type={type}>
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <m.span
                key="loader"
                {...spinIn}
                transition={reduced ? tweenInstant : contentTransition}
                className="inline-flex">
                <Loader aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
              </m.span>
            ) : icon ? (
              <m.span
                key="icon"
                {...spinIn}
                transition={reduced ? tweenInstant : contentTransition}
                className="inline-flex">
                {icon}
              </m.span>
            ) : null}
          </AnimatePresence>
          {!isCollapsed && children}
          {!isCollapsed && secondIcon}
        </m.button>
      </LazyMotion>
    )
  },
)
MotionButton.displayName = 'MotionButton'

export { MotionButton }
