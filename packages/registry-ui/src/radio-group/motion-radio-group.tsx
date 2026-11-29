'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDuckReducedMotion } from '@gentleduck/motion'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { checkerBounce, contentTransition } from '@gentleduck/motion/presets/content'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { tweenInstant } from '@gentleduck/motion/transitions/tweens'
import { useSvgIndicator } from '@gentleduck/primitives/checkers'
import * as RadioGroupPrimitive from '@gentleduck/primitives/radio-group'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { RadioGroup } from './radio-group'

const MotionRadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> & {
    indicator?: React.ReactElement
    checkedIndicator?: React.ReactElement
    index?: number
  }
>(({ className, indicator, checkedIndicator, children, textValue, index = 0, onClick, id, style, ...props }, ref) => {
  const content = useMotionPreset(scaleIn, { transition: springBouncy, delay: index * 0.05 })
  const [bounce, setBounce] = React.useState(false)
  const reduced = useDuckReducedMotion()
  const { indicatorReady, checkedIndicatorReady, inputStyle, SvgIndicator } = useSvgIndicator({
    checkedIndicator,
    indicator,
  })
  const generatedId = React.useId()
  const itemId = id ?? generatedId
  const resolvedTextValue =
    textValue ?? (typeof children === 'string' || typeof children === 'number' ? String(children) : undefined)

  const indicatorStateClass = cn(
    indicatorReady &&
      'after:mask-[var(--svg-off)] after:scale-100 after:bg-muted-foreground after:opacity-100 data-[state=checked]:after:bg-current',
    checkedIndicatorReady
      ? 'data-[state=checked]:after:mask-[var(--svg-on)]'
      : indicatorReady && 'data-[state=checked]:after:mask-none',
  )

  return (
    <LazyMotion features={loadDomAnimation}>
      <m.div
        initial={content.initial}
        animate={content.animate}
        transition={content.transition}
        className="group/radio flex items-center gap-2">
        <m.div
          animate={bounce ? checkerBounce : {}}
          transition={reduced ? tweenInstant : contentTransition}
          onAnimationComplete={() => setBounce(false)}
          className="inline-flex">
          <RadioGroupPrimitive.Item
            id={itemId}
            className={cn(
              'relative m-0 flex size-[1em] appearance-none items-center rounded-full p-2 before:absolute before:-inset-[3px]',
              'border border-muted-foreground/70 text-primary-foreground data-[state=checked]:border-primary data-[state=checked]:bg-primary',
              'forced-colors:data-[state=checked]:border-[Highlight] forced-colors:data-[state=checked]:bg-[Highlight] forced-colors:data-[state=checked]:text-[HighlightText] forced-colors:data-[state=checked]:forced-color-adjust-none',
              'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
              'cursor-pointer data-disabled:cursor-not-allowed data-disabled:opacity-50',
              'aria-invalid:border-destructive aria-invalid:ring-destructive dark:aria-invalid:border-destructive/50',
              'after:mask-type-alpha after:mask-contain after:absolute after:block after:size-[1em] after:rounded-[inherit] after:bg-current after:drop-shadow',
              'after:opacity-0 data-[state=checked]:after:opacity-100',
              'justify-center after:text-[10px]',
              'after:scale-0 data-[state=checked]:after:scale-100',
              indicatorStateClass,
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 dark:data-[state=unchecked]:bg-input/30',
              'transition-[color,background-color,border-color,box-shadow,opacity] duration-200 ease-(--gentleduck-motion-ease)',
              '[&:before,&:after]:transition-[opacity,transform,translate,scale,rotate] [&:before,&:after]:duration-[inherit] [&:before,&:after]:ease-[inherit]',
              className,
            )}
            ref={ref}
            style={{ ...style, ...inputStyle }}
            textValue={resolvedTextValue}
            onClick={(e) => {
              setBounce(true)
              onClick?.(e)
            }}
            {...props}
          />
        </m.div>
        <SvgIndicator />
        {children || children === 0 ? (
          <label
            className="cursor-pointer font-normal text-sm group-has-disabled/radio:cursor-not-allowed group-has-disabled/radio:opacity-70"
            data-slot="radio-label"
            htmlFor={itemId}>
            {children}
          </label>
        ) : null}
      </m.div>
    </LazyMotion>
  )
})
MotionRadioGroupItem.displayName = 'MotionRadioGroupItem'

const MotionRadioGroup = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ children, ...props }, ref) => (
  <RadioGroup ref={ref} {...props}>
    {React.Children.map(children, (child, i) => {
      if (React.isValidElement(child) && child.type === MotionRadioGroupItem) {
        return React.cloneElement(child as React.ReactElement<{ index?: number }>, { index: i })
      }
      return child
    })}
  </RadioGroup>
))
MotionRadioGroup.displayName = 'MotionRadioGroup'

export { MotionRadioGroup, MotionRadioGroupItem }
