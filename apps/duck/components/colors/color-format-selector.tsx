import { cn } from '@gentleduck/libs/cn'
import { Button } from '@gentleduck/registry-ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@gentleduck/registry-ui/select'
import { Skeleton } from '@gentleduck/registry-ui/skeleton'
import * as React from 'react'
import { useColors } from '~/hooks/use-colors'
import { type Color, getColorFormat } from '~/lib/colors'

export function ColorFormatSelector({
  color,
  className,
  ...props
}: Omit<React.ComponentProps<typeof SelectTrigger>, 'color'> & {
  color: Color
}) {
  const { format, setFormat, isLoading } = useColors()
  const formats = React.useMemo(() => getColorFormat(color), [color])

  return (
    <Select onValueChange={setFormat as never} value={format}>
      <Button asChild size={'sm'} variant="ghost">
        <SelectTrigger
          aria-label="Color format"
          className={cn('relative', isLoading && 'pointer-events-none [&>*]:invisible', className)}
          {...props}>
          {isLoading && <Skeleton className="visible! absolute inset-0 bg-muted/50" />}
          <span className="font-medium text-sm">Format: </span>
          <span className="font-mono text-muted-foreground">{format}</span>
        </SelectTrigger>
      </Button>
      <SelectContent side="bottom" align="end">
        {Object.entries(formats).map(([format, value]) => (
          <SelectItem
            className="gap-2 rounded-lg [&>span]:flex [&>span]:items-center [&>span]:gap-2"
            key={format}
            value={format}>
            <span className="font-medium text-sm">{format}</span>
            <span className="font-mono text-muted-foreground text-xs">{value}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
