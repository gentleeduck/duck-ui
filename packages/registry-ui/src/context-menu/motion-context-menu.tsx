'use client'

import { cn } from '@gentleduck/libs/cn'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { MotionRootContext, useMotionContent, useMotionMount, useMotionRoot } from '@gentleduck/motion/use-motion-root'
import * as ContextMenuPrimitive from '@gentleduck/primitives/context-menu'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import {
  ContextMenuContainerContext,
  ContextMenuHighlightContext,
  type IContextMenuContentProps,
  type IContextMenuSubContentProps,
} from './context-menu'
import {
  contextMenuContentStyle,
  contextMenuHighlightStyle,
  contextMenuSubContentStyle,
} from './context-menu.constants'

function MotionContextMenu({
  children,
  open,
  onOpenChange,
  ...rest
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Root>) {
  const { rootProps, contextValue } = useMotionRoot({ open, onOpenChange })
  return (
    <MotionRootContext.Provider value={contextValue}>
      <ContextMenuPrimitive.Root {...rootProps} {...rest}>
        {children}
      </ContextMenuPrimitive.Root>
    </MotionRootContext.Provider>
  )
}
MotionContextMenu.displayName = 'MotionContextMenu'

const MotionContextMenuContent = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Content>,
  IContextMenuContentProps
>(({ className, children, container, collisionPadding = 10, highlight = true, ...props }, ref) => {
  const { isOpen } = useMotionContent()
  const content = useMotionPreset(scaleIn, { transition: springBouncy })
  const shouldRender = useMotionMount(isOpen)

  if (!shouldRender) return null

  return (
    <ContextMenuContainerContext.Provider value={container}>
      <ContextMenuHighlightContext.Provider value={highlight}>
        <LazyMotion features={loadDomAnimation}>
          <ContextMenuPrimitive.Portal container={container} forceMount>
            <ContextMenuPrimitive.Content ref={ref} collisionPadding={collisionPadding} forceMount asChild {...props}>
              <m.div
                className={cn(contextMenuContentStyle, className)}
                initial={content.initial}
                animate={isOpen ? content.animate : { ...content.exit, pointerEvents: 'none' }}
                transition={content.transition}>
                {highlight && <ContextMenuPrimitive.Highlight className={contextMenuHighlightStyle} />}
                {children}
              </m.div>
            </ContextMenuPrimitive.Content>
          </ContextMenuPrimitive.Portal>
        </LazyMotion>
      </ContextMenuHighlightContext.Provider>
    </ContextMenuContainerContext.Provider>
  )
})
MotionContextMenuContent.displayName = 'MotionContextMenuContent'

function MotionContextMenuSub({
  children,
  open,
  defaultOpen,
  onOpenChange,
  ...rest
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Sub>) {
  const { rootProps, contextValue } = useMotionRoot({ open, defaultOpen, onOpenChange })
  return (
    <MotionRootContext.Provider value={contextValue}>
      <ContextMenuPrimitive.Sub {...rootProps} {...rest}>
        {children}
      </ContextMenuPrimitive.Sub>
    </MotionRootContext.Provider>
  )
}
MotionContextMenuSub.displayName = 'MotionContextMenuSub'

const MotionContextMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.SubContent>,
  IContextMenuSubContentProps
>(({ className, children, collisionPadding = 10, sideOffset = 8, alignOffset = -5, highlight: own, ...props }, ref) => {
  const menu = React.useContext(ContextMenuHighlightContext)
  const highlight = own ?? menu
  const { isOpen } = useMotionContent()
  const content = useMotionPreset(scaleIn, { transition: springBouncy })
  const shouldRender = useMotionMount(isOpen)
  const container = React.useContext(ContextMenuContainerContext)

  if (!shouldRender) return null

  return (
    <ContextMenuHighlightContext.Provider value={highlight}>
      <LazyMotion features={loadDomAnimation}>
        <ContextMenuPrimitive.Portal container={container} forceMount>
          <ContextMenuPrimitive.SubContent
            ref={ref}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            forceMount
            asChild
            {...props}>
            <m.div
              className={cn(contextMenuSubContentStyle, className)}
              initial={content.initial}
              animate={isOpen ? content.animate : { ...content.exit, pointerEvents: 'none' }}
              transition={content.transition}>
              {highlight && <ContextMenuPrimitive.Highlight className={contextMenuHighlightStyle} />}
              {children}
            </m.div>
          </ContextMenuPrimitive.SubContent>
        </ContextMenuPrimitive.Portal>
      </LazyMotion>
    </ContextMenuHighlightContext.Provider>
  )
})
MotionContextMenuSubContent.displayName = 'MotionContextMenuSubContent'

export { MotionContextMenu, MotionContextMenuContent, MotionContextMenuSub, MotionContextMenuSubContent }
