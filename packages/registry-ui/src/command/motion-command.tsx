'use client'

import { cn } from '@gentleduck/libs/cn'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { fadeIn } from '@gentleduck/motion/presets/fade-in'
import { tweenNormal } from '@gentleduck/motion/transitions/tweens'
import * as CommandPrimitive from '@gentleduck/primitives/command'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { DialogDescription, DialogTitle, MotionDialog, MotionDialogContent } from '../dialog'
import { COMMAND_ITEM_CLASSNAME, COMMAND_ITEM_FOCUS_CLASSNAME, Command, CommandHighlightContext } from './command'
import type { ICommandDialogProps } from './command.types'

function MotionCommandDialog({
  children,
  shouldFilter,
  loop,
  filter,
  vimBindings,
  disablePointerSelection,
  limit,
  value,
  defaultValue,
  onValueChange,
  contentClassName,
  title = 'Command Palette',
  description = 'Search for commands and navigation items',
  ...props
}: React.ComponentPropsWithoutRef<typeof MotionDialog> & ICommandDialogProps) {
  return (
    <MotionDialog {...props}>
      <MotionDialogContent
        className={cn(
          'top-[max(1rem,calc(50%-15.625rem))] max-h-[calc(100dvh-1rem-max(1rem,calc(50%-15.625rem)))] max-w-full translate-y-0 overflow-hidden rounded-xl p-0 lg:w-175',
          contentClassName,
        )}
        hideClose>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command
          className="max-w-full"
          shouldFilter={shouldFilter}
          loop={loop}
          filter={filter}
          vimBindings={vimBindings}
          disablePointerSelection={disablePointerSelection}
          limit={limit}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}>
          {children}
        </Command>
      </MotionDialogContent>
    </MotionDialog>
  )
}
MotionCommandDialog.displayName = 'MotionCommandDialog'

const MotionCommandItem = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Item>,
  Omit<
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>,
    'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'index'
  > & {
    /** Its place in the entrance, which fades it in 20ms after the place before, up to the eighth. It is not a place in a `virtual` list. */
    index?: number
  }
>(({ className, index = 0, children, ...props }, ref) => {
  const options = React.useMemo(() => ({ transition: tweenNormal, delay: Math.min(index, 8) * 0.02 }), [index])
  const content = useMotionPreset(fadeIn, options)
  const highlight = React.useContext(CommandHighlightContext)
  return (
    <LazyMotion features={loadDomAnimation}>
      <CommandPrimitive.Item asChild ref={ref} {...props}>
        <m.li
          className={cn(COMMAND_ITEM_CLASSNAME, !highlight && COMMAND_ITEM_FOCUS_CLASSNAME, className)}
          initial={content.initial}
          animate={content.animate}
          transition={content.transition}>
          {children}
        </m.li>
      </CommandPrimitive.Item>
    </LazyMotion>
  )
})
MotionCommandItem.displayName = 'MotionCommandItem'

export { MotionCommandDialog, MotionCommandItem }
