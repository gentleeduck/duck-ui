import { cn } from '@gentleduck/libs/cn'
import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'

const VARIANT_OF_TONE = {
  default: 'default',
  deprecated: 'destructive',
  info: 'default',
  warning: 'warning',
} as const

// A callout is part of the page, read in order: `note`, not the live region an alert's own role would make it.
export function Callout({
  title,
  children,
  icon,
  tone = 'default',
  className,
  ...props
}: Omit<React.ComponentPropsWithoutRef<typeof Alert>, 'variant'> & {
  icon?: React.ReactNode
  tone?: keyof typeof VARIANT_OF_TONE
}) {
  return (
    <Alert className={cn('my-6', className)} role="note" variant={VARIANT_OF_TONE[tone]} {...props}>
      {icon}
      {title && <AlertTitle>{title}</AlertTitle>}
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}
