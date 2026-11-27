import type * as SelectPrimitive from '@gentleduck/primitives/select'
import type * as React from 'react'

export interface ISelectTriggerProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> {}

export interface ISelectContentProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content> {
  /** A highlight that slides to the item the pointer or the keys are on. Off, each item draws its own focus. */
  highlight?: boolean
}
