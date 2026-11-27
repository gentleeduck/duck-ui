'use client'

import { cn } from '@gentleduck/libs/cn'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { fadeIn } from '@gentleduck/motion/presets/fade-in'
import { rotateIn } from '@gentleduck/motion/presets/rotate-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { MotionRootContext, useMotionContent, useMotionMount, useMotionRoot } from '@gentleduck/motion/use-motion-root'
import * as DialogPrimitive from '@gentleduck/primitives/dialog'
import { X } from 'lucide-react'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import { DialogPortal } from './dialog'
import type { IDialogContentProps } from './dialog.types'

function MotionDialog({
  children,
  open,
  defaultOpen,
  onOpenChange,
  ...rest
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) {
  const { rootProps, contextValue } = useMotionRoot({ open, defaultOpen, onOpenChange })
  return (
    <MotionRootContext.Provider value={contextValue}>
      <DialogPrimitive.Root {...rootProps} {...rest}>
        {children}
      </DialogPrimitive.Root>
    </MotionRootContext.Provider>
  )
}
MotionDialog.displayName = 'MotionDialog'

const MotionDialogContent = React.forwardRef<React.ComponentRef<typeof DialogPrimitive.Content>, IDialogContentProps>(
  ({ className, children, closeText = 'Close', hideClose = false, container, overlayClassName, ...props }, ref) => {
    const { isOpen } = useMotionContent()
    const overlay = useMotionPreset(fadeIn, { transition: springBouncy })
    const content = useMotionPreset(rotateIn, { transition: springBouncy })
    const shouldRender = useMotionMount(isOpen)

    if (!shouldRender) return null

    return (
      <LazyMotion features={loadDomAnimation}>
        <DialogPortal container={container} forceMount>
          <DialogPrimitive.Overlay forceMount asChild lockScroll>
            <m.div
              className={cn(
                'fixed inset-0 z-50 bg-[var(--overlay,rgb(0_0_0/0.3))] supports-backdrop-filter:backdrop-blur-xs',
                overlayClassName,
              )}
              initial={overlay.initial}
              animate={isOpen ? overlay.animate : { ...overlay.exit, pointerEvents: 'none' }}
              transition={overlay.transition}
            />
          </DialogPrimitive.Overlay>
          <DialogPrimitive.Content ref={ref} forceMount asChild {...props}>
            <m.div
              className={cn(
                'fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-6 overflow-y-auto overscroll-contain rounded-xl bg-popover p-6 text-popover-foreground text-sm ring-1 ring-foreground/10',
                className,
              )}
              initial={content.initial}
              animate={isOpen ? content.animate : { ...content.exit, pointerEvents: 'none' }}
              transition={content.transition}>
              {children}
              {!hideClose && (
                <DialogPrimitive.Close className="absolute end-4 top-4 inline-flex size-7 items-center justify-center rounded-md transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-muted/50">
                  <X aria-hidden="true" className="size-4" />
                  <span className="sr-only">{closeText}</span>
                </DialogPrimitive.Close>
              )}
            </m.div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </LazyMotion>
    )
  },
)
MotionDialogContent.displayName = 'MotionDialogContent'

export { MotionDialog, MotionDialogContent }
