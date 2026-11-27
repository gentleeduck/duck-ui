'use client'

import { cn } from '@gentleduck/libs/cn'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { MotionRootContext, useMotionContent, useMotionMount, useMotionRoot } from '@gentleduck/motion/use-motion-root'
import * as DropdownMenuPrimitive from '@gentleduck/primitives/dropdown-menu'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import {
  DropdownMenuArrowSlotContext,
  DropdownMenuHighlightContext,
  type IDropdownMenuContentProps,
  type IDropdownMenuSubContentProps,
} from './dropdown-menu'
import {
  dropdownMenuContentStyle,
  dropdownMenuHighlightStyle,
  dropdownMenuScrollStyle,
  dropdownMenuSubContentStyle,
} from './dropdown-menu.constants'

function MotionDropdownMenu({
  children,
  open,
  defaultOpen,
  onOpenChange,
  ...rest
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>) {
  const { rootProps, contextValue } = useMotionRoot({ open, defaultOpen, onOpenChange })
  return (
    <MotionRootContext.Provider value={contextValue}>
      <DropdownMenuPrimitive.Root {...rootProps} {...rest}>
        {children}
      </DropdownMenuPrimitive.Root>
    </MotionRootContext.Provider>
  )
}
MotionDropdownMenu.displayName = 'MotionDropdownMenu'

const MotionDropdownMenuContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
  IDropdownMenuContentProps
>(({ className, sideOffset = 4, children, collisionPadding = 10, highlight = true, ...props }, ref) => {
  const { isOpen } = useMotionContent()
  const content = useMotionPreset(scaleIn, { transition: springBouncy })
  const shouldRender = useMotionMount(isOpen)
  const [arrowSlot, setArrowSlot] = React.useState<HTMLSpanElement | null>(null)

  if (!shouldRender) return null

  return (
    <DropdownMenuHighlightContext.Provider value={highlight}>
      <LazyMotion features={loadDomAnimation}>
        <DropdownMenuPrimitive.Portal forceMount>
          <DropdownMenuPrimitive.Content
            ref={ref}
            collisionPadding={collisionPadding}
            sideOffset={sideOffset}
            forceMount
            asChild
            {...props}>
            <m.div
              className={cn(dropdownMenuContentStyle, className)}
              initial={content.initial}
              animate={isOpen ? content.animate : { ...content.exit, pointerEvents: 'none' }}
              transition={content.transition}>
              <DropdownMenuArrowSlotContext.Provider value={arrowSlot}>
                <div className={dropdownMenuScrollStyle}>
                  {highlight && <DropdownMenuPrimitive.Highlight className={dropdownMenuHighlightStyle} />}
                  {children}
                </div>
                <span className="contents" ref={setArrowSlot} />
              </DropdownMenuArrowSlotContext.Provider>
            </m.div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </LazyMotion>
    </DropdownMenuHighlightContext.Provider>
  )
})
MotionDropdownMenuContent.displayName = 'MotionDropdownMenuContent'

function MotionDropdownMenuSub({
  children,
  open,
  defaultOpen,
  onOpenChange,
  ...rest
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Sub>) {
  const { rootProps, contextValue } = useMotionRoot({ open, defaultOpen, onOpenChange })
  return (
    <MotionRootContext.Provider value={contextValue}>
      <DropdownMenuPrimitive.Sub {...rootProps} {...rest}>
        {children}
      </DropdownMenuPrimitive.Sub>
    </MotionRootContext.Provider>
  )
}
MotionDropdownMenuSub.displayName = 'MotionDropdownMenuSub'

const MotionDropdownMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
  IDropdownMenuSubContentProps
>(({ className, children, collisionPadding = 10, sideOffset = 9, alignOffset = -4, highlight: own, ...props }, ref) => {
  const menu = React.useContext(DropdownMenuHighlightContext)
  const highlight = own ?? menu
  const { isOpen } = useMotionContent()
  const content = useMotionPreset(scaleIn, { transition: springBouncy })
  const shouldRender = useMotionMount(isOpen)
  const [arrowSlot, setArrowSlot] = React.useState<HTMLSpanElement | null>(null)

  if (!shouldRender) return null

  return (
    <DropdownMenuHighlightContext.Provider value={highlight}>
      <DropdownMenuArrowSlotContext.Provider value={undefined}>
        <LazyMotion features={loadDomAnimation}>
          <DropdownMenuPrimitive.Portal forceMount>
            <DropdownMenuPrimitive.SubContent
              ref={ref}
              sideOffset={sideOffset}
              alignOffset={alignOffset}
              collisionPadding={collisionPadding}
              forceMount
              asChild
              {...props}>
              <m.div
                className={cn(dropdownMenuSubContentStyle, className)}
                initial={content.initial}
                animate={isOpen ? content.animate : { ...content.exit, pointerEvents: 'none' }}
                transition={content.transition}>
                <DropdownMenuArrowSlotContext.Provider value={arrowSlot}>
                  <div className={dropdownMenuScrollStyle}>
                    {highlight && <DropdownMenuPrimitive.Highlight className={dropdownMenuHighlightStyle} />}
                    {children}
                  </div>
                  <span className="contents" ref={setArrowSlot} />
                </DropdownMenuArrowSlotContext.Provider>
              </m.div>
            </DropdownMenuPrimitive.SubContent>
          </DropdownMenuPrimitive.Portal>
        </LazyMotion>
      </DropdownMenuArrowSlotContext.Provider>
    </DropdownMenuHighlightContext.Provider>
  )
})
MotionDropdownMenuSubContent.displayName = 'MotionDropdownMenuSubContent'

export { MotionDropdownMenu, MotionDropdownMenuContent, MotionDropdownMenuSub, MotionDropdownMenuSubContent }
