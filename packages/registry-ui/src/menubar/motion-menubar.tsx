'use client'

import { cn } from '@gentleduck/libs/cn'
import { loadDomAnimation } from '@gentleduck/motion/motion-features'
import { useMotionPreset } from '@gentleduck/motion/motion-presets'
import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { springBouncy } from '@gentleduck/motion/transitions/springs'
import { useMotionMount } from '@gentleduck/motion/use-motion-root'
import * as MenubarPrimitive from '@gentleduck/primitives/menubar'
import { LazyMotion, m } from 'motion/react'
import * as React from 'react'
import {
  type IMenubarContentProps,
  MenubarContainerContext,
  MenubarHighlightContext,
  useMenubarMenuState,
} from './menubar'
import { menubarContentStyle, menubarHighlightStyle } from './menubar.constants'

const MotionMenubarContent = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Content>,
  IMenubarContentProps
>(
  (
    { className, align = 'start', alignOffset = -4, sideOffset = 8, children, container, highlight = true, ...props },
    ref,
  ) => {
    const { open, replaced } = useMenubarMenuState()
    const content = useMotionPreset(scaleIn, { transition: springBouncy })
    const shouldRender = useMotionMount(open)

    if (!shouldRender || replaced) return null

    return (
      <MenubarContainerContext.Provider value={container}>
        <MenubarHighlightContext.Provider value={highlight}>
          <LazyMotion features={loadDomAnimation}>
            <MenubarPrimitive.Portal container={container} forceMount>
              <MenubarPrimitive.Content
                ref={ref}
                align={align}
                alignOffset={alignOffset}
                sideOffset={sideOffset}
                forceMount
                asChild
                {...props}>
                <m.div
                  className={cn(menubarContentStyle, className)}
                  initial={content.initial}
                  animate={open ? content.animate : { ...content.exit, pointerEvents: 'none' }}
                  transition={content.transition}>
                  {highlight && <MenubarPrimitive.Highlight className={menubarHighlightStyle} />}
                  {children}
                </m.div>
              </MenubarPrimitive.Content>
            </MenubarPrimitive.Portal>
          </LazyMotion>
        </MenubarHighlightContext.Provider>
      </MenubarContainerContext.Provider>
    )
  },
)
MotionMenubarContent.displayName = 'MotionMenubarContent'

export { MotionMenubarContent }
