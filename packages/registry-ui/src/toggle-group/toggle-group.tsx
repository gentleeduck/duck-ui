'use client'

import { cn } from '@gentleduck/libs/cn'
import { Highlight } from '@gentleduck/primitives/highlight'
import * as ToggleGroupPrimitive from '@gentleduck/primitives/toggle-group'
import type { Variants } from '@gentleduck/variants'
import * as React from 'react'
import { toggleVariants } from '../toggle/toggle.constants'

interface IToggleGroupContextProps extends Omit<Variants.VariantProps<typeof toggleVariants>, 'hover'> {
  type?: 'single' | 'multiple'
  highlight?: boolean
}

const ToggleGroupContext = React.createContext<IToggleGroupContextProps>({
  highlight: true,
  size: 'default',
  variant: 'default',
})

// Off under `MotionToggleGroup`, whose items draw their own.
export const ToggleGroupIndicatorContext = React.createContext(true)

export const toggleGroupHighlightStyle =
  'rounded-(--gentleduck-highlight-radius) bg-muted opacity-0 transition-[opacity,transform,width,height,border-radius] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

type ToggleGroupElement = React.ComponentRef<typeof ToggleGroupPrimitive.Root>
type IToggleGroupProps = React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root> &
  Omit<Variants.VariantProps<typeof toggleVariants>, 'hover'> & {
    /** A highlight that slides to the item the pointer or the keys are on. Off, each item draws its own hover. */
    highlight?: boolean
  }
type ToggleGroupProps = IToggleGroupProps

const ToggleGroup: React.ForwardRefExoticComponent<IToggleGroupProps & React.RefAttributes<ToggleGroupElement>> =
  React.forwardRef<ToggleGroupElement, IToggleGroupProps>(
    ({ className, variant = 'default', size = 'default', highlight = true, children, ...props }, ref) => {
      const { type } = props
      const vertical = props.orientation === 'vertical'
      // Items on together would need a fill each, so only a single group slides one.
      const indicator = React.useContext(ToggleGroupIndicatorContext) && highlight && type === 'single'
      const contextValue = React.useMemo<IToggleGroupContextProps>(
        () => ({ highlight, size, type, variant }),
        [highlight, size, type, variant],
      )
      return (
        <ToggleGroupContext.Provider value={contextValue}>
          <ToggleGroupPrimitive.Root
            className={cn(
              'isolate flex rounded-md',
              // Counted among the items alone, so the highlight among them takes no corner and no border.
              vertical
                ? 'flex-col items-stretch [&>:nth-child(1_of_[data-slot=toggle-group-item])]:rounded-t-md [&>:nth-last-child(1_of_[data-slot=toggle-group-item])]:rounded-b-md'
                : 'items-center justify-center [&>:nth-child(1_of_[data-slot=toggle-group-item])]:rounded-s-md [&>:nth-last-child(1_of_[data-slot=toggle-group-item])]:rounded-e-md',
              variant === 'outline' && 'shadow-xs',
              // The item that is on draws its own fill until the indicator is measured, so a page drawn on the server has one.
              indicator &&
                '[&:has(>[data-slot=toggle-group-indicator][data-visible])>[data-slot=toggle-group-item]]:bg-transparent',
              variant === 'outline' &&
                (vertical
                  ? '[&>[data-slot=toggle-group-item]:not(:nth-last-child(1_of_[data-slot=toggle-group-item]))]:border-b-0'
                  : '[&>[data-slot=toggle-group-item]:not(:nth-last-child(1_of_[data-slot=toggle-group-item]))]:border-e-0'),
              className,
            )}
            ref={ref}
            {...props}>
            {props.asChild ? (
              children
            ) : (
              <>
                {highlight && (
                  <Highlight
                    className={toggleGroupHighlightStyle}
                    data-slot="toggle-group-highlight"
                    items='[data-slot="toggle-group-item"]'
                  />
                )}
                {indicator && (
                  <Highlight
                    active='[data-state="on"]'
                    className="rounded-(--gentleduck-highlight-radius) bg-muted opacity-0 transition-[opacity,transform,width,height,border-radius] duration-200 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-none motion-reduce:transition-none forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none"
                    data-slot="toggle-group-indicator"
                    items='[data-slot="toggle-group-item"]'
                  />
                )}
                {children}
              </>
            )}
          </ToggleGroupPrimitive.Root>
        </ToggleGroupContext.Provider>
      )
    },
  )
ToggleGroup.displayName = 'ToggleGroup'

type ToggleGroupItemElement = React.ComponentRef<typeof ToggleGroupPrimitive.Item>
type IToggleGroupItemProps = React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> &
  Omit<Variants.VariantProps<typeof toggleVariants>, 'hover'>
type ToggleGroupItemProps = IToggleGroupItemProps
const ToggleGroupItem: React.ForwardRefExoticComponent<
  IToggleGroupItemProps & React.RefAttributes<ToggleGroupItemElement>
> = React.forwardRef<ToggleGroupItemElement, IToggleGroupItemProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    const context = React.useContext(ToggleGroupContext)

    return (
      <ToggleGroupPrimitive.Item
        className={cn(
          toggleVariants({
            hover: context.highlight ? 'false' : 'true',
            size: size || context.size,
            variant: variant || context.variant,
          }),
          'relative rounded-none shadow-none focus-visible:z-10 focus-visible:ring-offset-0',
          className,
        )}
        ref={ref}
        {...props}>
        {children}
      </ToggleGroupPrimitive.Item>
    )
  },
)
ToggleGroupItem.displayName = 'ToggleGroupItem'

export type {
  IToggleGroupContextProps,
  IToggleGroupItemProps,
  IToggleGroupProps,
  ToggleGroupElement,
  ToggleGroupItemElement,
  ToggleGroupItemProps,
  ToggleGroupProps,
}
export { ToggleGroup, ToggleGroupContext, ToggleGroupItem }
