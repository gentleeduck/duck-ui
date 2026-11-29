import { cva } from '@gentleduck/variants'

export const toggleVariants = cva(
  'inline-flex cursor-pointer select-none items-center justify-center gap-1 rounded-md font-medium text-sm transition-[color,box-shadow] not-data-disabled:hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-disabled:cursor-not-allowed data-[state=on]:bg-muted data-[state=on]:text-accent-foreground data-disabled:opacity-50 forced-colors:data-[state=on]:bg-[Highlight] forced-colors:data-[state=on]:text-[HighlightText] forced-colors:data-[state=on]:forced-color-adjust-none [&_svg:not([class*=size-])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    defaultVariants: {
      hover: 'true',
      size: 'default',
      variant: 'default',
    },
    variants: {
      /** Whether it draws its own background under the pointer. Off in a group whose highlight draws it. */
      hover: {
        false: '',
        true: 'not-data-disabled:hover:bg-muted',
      },
      size: {
        default: 'h-9 min-w-9 px-2.5 has-[>svg]:px-2',
        lg: 'h-10 min-w-10 px-2.5 has-[>svg]:px-2',
        sm: 'h-8 min-w-8 px-2.5 has-[>svg]:px-1.5',
      },
      variant: {
        default: 'bg-transparent',
        outline: 'border border-input bg-transparent shadow-xs',
      },
    },
  },
)
