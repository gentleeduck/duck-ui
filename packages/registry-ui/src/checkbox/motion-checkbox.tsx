'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDuckReducedMotion } from '@gentleduck/motion'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { checkerBounce, contentTransition } from '@gentleduck/motion/presets/content'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { tweenInstant } from '@gentleduck/motion/transitions/tweens'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { Label } from '../label'
import { Checkbox } from './checkbox'
import type { ICheckboxGroupProps, ICheckboxProps, ICheckboxWithLabelProps } from './checkbox.types'

const MotionCheckbox = React.forwardRef<HTMLInputElement, ICheckboxProps>(({ onCheckedChange, ...props }, ref) => {
  const [bounce, setBounce] = React.useState(false)
  const reduced = useDuckReducedMotion()
  return (
    <LazyMotion features={loadDomAnimation}>
      <m.div
        animate={bounce ? checkerBounce : {}}
        transition={reduced ? tweenInstant : contentTransition}
        onAnimationComplete={() => setBounce(false)}
        className="inline-flex">
        <Checkbox
          ref={ref}
          onCheckedChange={(next) => {
            setBounce(true)
            onCheckedChange?.(next)
          }}
          {...props}
        />
      </m.div>
    </LazyMotion>
  )
})
MotionCheckbox.displayName = 'MotionCheckbox'

const MotionCheckboxWithLabel = React.forwardRef<
  HTMLDivElement,
  Omit<ICheckboxWithLabelProps, 'ref' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> & {
    index?: number
  }
>(({ id, checkbox, label, className, index = 0, ...props }, ref) => {
  const { className: labelClassName, ...labelProps } = label
  const content = useMotionPreset(scaleIn, { transition: springBouncy, delay: index * 0.05 })
  return (
    <LazyMotion features={loadDomAnimation}>
      <m.div
        className={cn('flex items-center justify-start gap-2', className)}
        ref={ref}
        initial={content.initial}
        animate={content.animate}
        transition={content.transition}
        {...props}
        data-slot="checkbox-with-label">
        <MotionCheckbox id={id} {...checkbox} />
        <Label className={cn('cursor-pointer', labelClassName)} htmlFor={id} {...labelProps} />
      </m.div>
    </LazyMotion>
  )
})
MotionCheckboxWithLabel.displayName = 'MotionCheckboxWithLabel'

const MotionCheckboxGroup = React.forwardRef<HTMLDivElement, Omit<ICheckboxGroupProps, 'ref'>>(
  ({ className, subtasks, defaults, ...props }, ref) => {
    const { checkbox, label } = defaults || {}
    return (
      <div className={cn('flex flex-col gap-2', className)} {...props} data-slot="checkbox-group" ref={ref}>
        {subtasks.map(({ id, title, checked }, i) => (
          <MotionCheckboxWithLabel
            checkbox={{
              ...checkbox,
              className: cn('size-4', checkbox?.className),
              defaultChecked: checked,
            }}
            label={{ ...label, children: title }}
            id={id}
            key={id}
            index={i}
          />
        ))}
      </div>
    )
  },
)
MotionCheckboxGroup.displayName = 'MotionCheckboxGroup'

export { MotionCheckbox, MotionCheckboxGroup, MotionCheckboxWithLabel }
