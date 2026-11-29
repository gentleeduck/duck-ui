'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@gentleduck/registry-ui/select'
import type { Variants } from '@gentleduck/variants'
import { cva } from '@gentleduck/variants'
import React from 'react'

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium text-sm outline-hidden transition-[color,background-color,border-color,box-shadow,opacity] focus-visible:border-ring focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",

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
        default: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--destructive)_85%,black)] dark:bg-destructive/75 dark:hover:bg-destructive/60',
        expandIcon: 'group/button relative bg-primary text-primary-foreground hover:bg-primary/90',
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

type ButtonVariantProps = Variants.VariantProps<typeof buttonVariants>

export default function Cva1() {
  const [variant, setVariant] = React.useState<ButtonVariantProps['variant']>('default')
  const [size, setSize] = React.useState<ButtonVariantProps['size']>('default')

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-6 p-6">
      <div className="absolute start-0 top-0 flex flex-col gap-4">
        <Select
          onValueChange={(next) => setVariant(next as ButtonVariantProps['variant'])}
          value={variant ?? 'default'}>
          <SelectTrigger aria-label="Variant" className="w-50">
            <SelectValue placeholder="Choose Variant" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Variant</SelectLabel>
              <SelectItem value="default">Default</SelectItem>
              <SelectItem value="destructive">Destructive</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="destructive-soft">Destructive soft</SelectItem>
              <SelectItem value="warning-soft">Warning soft</SelectItem>
              <SelectItem value="success-soft">Success soft</SelectItem>
              <SelectItem value="outline">Outline</SelectItem>
              <SelectItem value="dashed">Dashed</SelectItem>
              <SelectItem value="secondary">Secondary</SelectItem>
              <SelectItem value="ghost">Ghost</SelectItem>
              <SelectItem value="link">Link</SelectItem>
              <SelectItem value="nothing">Nothing</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select onValueChange={(next) => setSize(next as ButtonVariantProps['size'])} value={size ?? 'default'}>
          <SelectTrigger aria-label="Size" className="w-50">
            <SelectValue placeholder="Choose Size" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Size</SelectLabel>
              <SelectItem value="default">Default</SelectItem>
              <SelectItem value="sm">SM</SelectItem>
              <SelectItem value="lg">LG</SelectItem>
              <SelectItem value="icon">Icon</SelectItem>
              <SelectItem value="icon-sm">Icon SM</SelectItem>
              <SelectItem value="icon-lg">Icon LG</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Button size={size} variant={variant}>
        Button
      </Button>
    </div>
  )
}
