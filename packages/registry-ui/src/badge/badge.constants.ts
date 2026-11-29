import { cva } from '@gentleduck/variants'

export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-4xl border font-medium outline-hidden transition-[color,background-color,border-color,box-shadow] duration-200 ease-(--gentleduck-motion-ease) focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive [&>svg]:pointer-events-none [&_svg:not([class*=size-])]:size-3',
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-5 px-2 py-0.5 text-xs',
        icon: 'size-[1.6rem] rounded-full p-0 [&_svg:not([class*=size-])]:size-[.9rem]',
        lg: 'h-6 px-2.5 py-0.5 text-sm',
        sm: 'h-4.5 px-1.5 py-0 text-[.7rem]',
      },
      variant: {
        nothing: '!px-0 border-transparent text-accent-foreground',
        dashed:
          'border-input border-dashed bg-background text-accent-foreground [a&]:hover:bg-accent/50 [a&]:hover:text-accent-foreground',
        default: 'border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/80',
        secondary: 'border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground dark:bg-destructive/75 [a&]:hover:bg-[color-mix(in_oklab,var(--destructive)_85%,black)] dark:[a&]:hover:bg-destructive/60',
        outline: 'border-border text-foreground [a&]:hover:bg-muted [a&]:hover:text-muted-foreground',
        success:
          'border-transparent bg-success text-success-foreground dark:bg-success/60 [a&]:hover:bg-[color-mix(in_oklab,var(--success)_85%,black)] dark:[a&]:hover:bg-success/45',
        warning:
          'border-transparent bg-warning text-warning-foreground dark:bg-warning/60 [a&]:hover:bg-[color-mix(in_oklab,var(--warning)_85%,black)] dark:[a&]:hover:bg-warning/45',
        'destructive-soft':
          'border-destructive bg-destructive/50 text-foreground dark:border-destructive/40 dark:bg-destructive/40 [a&]:hover:border-[color-mix(in_oklab,var(--destructive)_85%,black)] [a&]:hover:bg-destructive/75 dark:[a&]:hover:border-destructive dark:[a&]:hover:bg-destructive/25',
        'success-soft':
          'border-success bg-success/50 text-foreground dark:border-success/40 dark:bg-success/40 [a&]:hover:border-[color-mix(in_oklab,var(--success)_85%,black)] [a&]:hover:bg-success/75 dark:[a&]:hover:border-success dark:[a&]:hover:bg-success/25',
        'warning-soft':
          'border-warning bg-warning/50 text-foreground dark:border-warning/40 dark:bg-warning/40 [a&]:hover:border-[color-mix(in_oklab,var(--warning)_85%,black)] [a&]:hover:bg-warning/75 dark:[a&]:hover:border-warning dark:[a&]:hover:bg-warning/25',
      },
    },
  },
)
