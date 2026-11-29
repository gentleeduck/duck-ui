import type { Variants } from '@gentleduck/variants'
import type { buttonVariants } from './button.constants'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    Variants.VariantProps<typeof buttonVariants> {
  /** Draws the button onto its one child, such as a link, in place of a `button`. */
  asChild?: boolean
  /** Draws the icon alone, at the `icon` size. The button then needs an `aria-label`. */
  isCollapsed?: boolean
  /** Shows a spinner in place of `icon`, marks the button busy and ignores presses, and keeps it focused. */
  loading?: boolean
  /** Drawn before the label. */
  icon?: React.ReactNode
  /** Drawn after the label. */
  secondIcon?: React.ReactNode
}

export type AnimationIconProps = {
  /** The label the icon slides in beside. */
  children: React.ReactNode
  /** The icon, and whether it slides in before the label (`left`) or after it (`right`), inside an `expandIcon` button. */
  animationIcon?: {
    icon?: React.ReactNode
    iconPlacement?: 'left' | 'right'
  }
}
