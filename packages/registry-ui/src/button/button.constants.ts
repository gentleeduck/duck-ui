import { cva } from '@gentleduck/variants'

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium text-sm outline-hidden transition-[color,background-color,border-color,box-shadow,opacity] duration-200 ease-(--gentleduck-motion-ease) [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",

  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        icon: 'size-9',
        'icon-lg': 'size-10',
        'icon-sm': 'size-8',
        lg: 'h-10 px-6 has-[>svg]:px-4',
        sm: 'h-8 gap-1.5 px-3 has-[>svg]:px-2.5',
      },
      variant: {
        dashed:
          'border border-input border-dashed bg-background text-accent-foreground shadow-xs hover:bg-accent/50 hover:text-accent-foreground',
        default: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--destructive)_85%,black)] dark:bg-destructive/75 dark:hover:bg-destructive/60',
        destructiveGhost: 'text-destructive hover:bg-destructive/10 hover:text-destructive',
        expandIcon: 'group/button bg-primary text-primary-foreground hover:bg-primary/90',
        ghost: 'text-accent-foreground hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
        nothing: '',
        outline:
          'border border-input bg-background text-accent-foreground shadow-xs hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
        success:
          'bg-success text-success-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--success)_85%,black)] dark:bg-success/60 dark:hover:bg-success/45',
        warning:
          'bg-warning text-warning-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--warning)_85%,black)] dark:bg-warning/60 dark:hover:bg-warning/45',
        'destructive-soft':
          'border border-destructive bg-destructive/50 text-foreground shadow-xs hover:border-[color-mix(in_oklab,var(--destructive)_85%,black)] hover:bg-destructive/75 dark:border-destructive/40 dark:bg-destructive/40 dark:hover:border-destructive dark:hover:bg-destructive/25',
        'success-soft':
          'border border-success bg-success/50 text-foreground shadow-xs hover:border-[color-mix(in_oklab,var(--success)_85%,black)] hover:bg-success/75 dark:border-success/40 dark:bg-success/40 dark:hover:border-success dark:hover:bg-success/25',
        'warning-soft':
          'border border-warning bg-warning/50 text-foreground shadow-xs hover:border-[color-mix(in_oklab,var(--warning)_85%,black)] hover:bg-warning/75 dark:border-warning/40 dark:bg-warning/40 dark:hover:border-warning dark:hover:bg-warning/25',
      },
    },
  },
)
