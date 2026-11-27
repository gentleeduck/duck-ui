'use client'

import { cn } from '@gentleduck/libs/cn'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { tapScale } from '@gentleduck/motion/presets/content'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { MotionRootContext, useMotionContent, useMotionMount, useMotionRoot } from '@gentleduck/motion/use-motion-root'
import * as SelectPrimitive from '@gentleduck/primitives/select'
import { ChevronDown } from 'lucide-react'
import { motion } from 'motion/react'
import * as React from 'react'
import { SelectHighlight, SelectHighlightContext, SelectScrollDownButton, SelectScrollUpButton } from './select'
import type { ISelectContentProps, ISelectTriggerProps } from './select.types'

function MotionSelect({
  children,
  open,
  defaultOpen,
  onOpenChange,
  ...rest
}: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root>) {
  const { rootProps, contextValue } = useMotionRoot({ open, defaultOpen, onOpenChange })
  return (
    <MotionRootContext.Provider value={contextValue}>
      <SelectPrimitive.Root {...rootProps} {...rest}>
        {children}
      </SelectPrimitive.Root>
    </MotionRootContext.Provider>
  )
}
MotionSelect.displayName = 'MotionSelect'

const MotionSelectContent = React.forwardRef<React.ComponentRef<typeof SelectPrimitive.Content>, ISelectContentProps>(
  ({ className, children, position = 'popper', highlight = true, ...props }, ref) => {
    const { isOpen } = useMotionContent()
    const content = useMotionPreset(scaleIn, { transition: springBouncy })
    const shouldRender = useMotionMount(isOpen)

    // Closed, the plain content renders the items where only the trigger reads them, so it still shows what is picked.
    if (!shouldRender) {
      return (
        <SelectPrimitive.Content position={position} {...props}>
          {children}
        </SelectPrimitive.Content>
      )
    }

    return (
      <SelectHighlightContext.Provider value={highlight}>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            ref={ref}
            position={position}
            forceMount
            asChild
            disableOutsidePointerEvents={false}
            lockScroll={false}
            {...props}>
            <motion.div
              className={cn(
                'relative z-50 max-h-(--gentleduck-select-content-available-height) min-w-36 origin-(--gentleduck-select-content-transform-origin) overflow-y-auto overflow-x-hidden overscroll-contain rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10',
                position === 'popper' &&
                  'data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1',
                className,
              )}
              initial={content.initial}
              animate={isOpen ? content.animate : { ...content.exit, pointerEvents: 'none' }}
              transition={content.transition}>
              <SelectScrollUpButton />
              <SelectPrimitive.Viewport
                className={cn(
                  'p-1',
                  position === 'popper' &&
                    'h-(--gentleduck-select-trigger-height) w-full min-w-(--gentleduck-select-trigger-width)',
                )}>
                {highlight && <SelectHighlight />}
                {children}
              </SelectPrimitive.Viewport>
              <SelectScrollDownButton />
            </motion.div>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectHighlightContext.Provider>
    )
  },
)
MotionSelectContent.displayName = 'MotionSelectContent'

const MotionSelectTrigger = React.forwardRef<React.ComponentRef<typeof SelectPrimitive.Trigger>, ISelectTriggerProps>(
  ({ className, children, ...props }, ref) => (
    // On the button itself: motion makes anything with a tap gesture focusable, so a wrapper became a second Tab stop.
    <SelectPrimitive.Trigger
      ref={ref}
      asChild
      data-slot="select-trigger"
      className={cn(
        'flex h-9 min-w-32 max-w-full cursor-pointer select-none items-center justify-between gap-1.5 whitespace-nowrap rounded-md border border-input bg-transparent py-2 ps-2.5 pe-2 text-sm shadow-xs transition-[color,background-color,border-color,box-shadow] duration-200 ease-(--gentleduck-motion-ease) focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring enabled:hover:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive data-placeholder:text-muted-foreground dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:enabled:hover:bg-input/50 [&>span]:line-clamp-1 [&>span]:min-w-0',
        className,
      )}
      {...props}>
      <motion.button type="button" whileTap={tapScale}>
        {children}
        <SelectPrimitive.Icon asChild>
          <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </motion.button>
    </SelectPrimitive.Trigger>
  ),
)
MotionSelectTrigger.displayName = 'MotionSelectTrigger'

export { MotionSelect, MotionSelectContent, MotionSelectTrigger }
