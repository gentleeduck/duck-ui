import { cn } from '@gentleduck/libs/cn'
import type { Block } from '@gentleduck/registers'
import * as React from 'react'
import { blockData } from '~/lib/registry-data'
import { ChartToolbar } from './chart-toolbar'

export function ChartDisplay({ name, children, className }: { name: string } & React.ComponentProps<'div'>) {
  const { highlightedFiles, item } = React.use(blockData(name))
  const highlightedCode = highlightedFiles[0]?.highlightedContent

  if (!highlightedCode) {
    return null
  }

  return (
    <div
      className={cn(
        'themes-wrapper group relative flex flex-col overflow-hidden rounded-xl border transition-[border-color,box-shadow] duration-200 ease-in-out hover:z-30',
        className,
      )}>
      <ChartToolbar
        chart={{ ...item, highlightedCode } as Block}
        className="relative z-20 flex justify-end border-b bg-card px-3 py-2.5 text-card-foreground">
        {children}
      </ChartToolbar>
      <div className="relative z-10 [&>div]:rounded-none [&>div]:border-none [&>div]:shadow-none">{children}</div>
    </div>
  )
}
