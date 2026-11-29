import { cva } from '@gentleduck/variants'

// oklab, not oklch: the theme's greys carry hue 0, which oklch would pull every tone toward red.
const tone =
  'border-[color-mix(in_oklab,var(--alert-tone)_35%,var(--border))] bg-[color-mix(in_oklab,var(--alert-tone)_8%,var(--card))] text-[color-mix(in_oklab,var(--alert-tone)_55%,var(--foreground))] *:data-[slot=alert-description]:text-current'

export const alertVariants = cva(
  'relative grid w-full grid-cols-[0_minmax(0,1fr)] items-start gap-y-0.5 rounded-lg border bg-card px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_minmax(0,1fr)] has-[>svg]:gap-x-2.5 [&>svg:not([class*=size-])]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current',
  {
    defaultVariants: {
      variant: 'default',
    },
    variants: {
      variant: {
        default: 'text-card-foreground',
        success: `${tone} [--alert-tone:var(--success)]`,
        warning: `${tone} [--alert-tone:var(--warning)]`,
        destructive: `${tone} [--alert-tone:var(--destructive)]`,
      },
    },
  },
)

export const alertTitleStyle =
  'col-start-2 min-h-4 font-medium [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground'

export const alertDescriptionStyle =
  'col-start-2 text-balance text-muted-foreground text-sm md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:first-child)]:mt-2 [&_p]:leading-relaxed'
