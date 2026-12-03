import { cn } from '@gentleduck/libs/cn'

import type { Block } from '@gentleduck/registers'
import { Separator } from '@gentleduck/registry-ui/separator'
import { AreaChart, BarChartBig, Hexagon, LineChart, MousePointer2, PieChart, Radar } from 'lucide-react'
import { BlockCopyButton } from '../blocks/block-copy-button'
import { ChartCodeViewer } from './chart-code-viewer'

export function ChartToolbar({ chart, className, children }: { chart: Block } & React.ComponentProps<'div'>) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex items-center gap-1.5 pl-1 text-[13px] text-muted-foreground [&>svg]:h-[0.9rem] [&>svg]:w-[0.9rem]">
        <ChartTitle chart={chart} />
      </div>
      <div className="ml-auto flex items-center gap-2 [&>form]:flex">
        <BlockCopyButton
          className="h-6 w-6 rounded-md bg-transparent text-foreground shadow-none hover:bg-muted dark:text-foreground [&_svg]:size-3"
          code={chart.files?.[0]?.content ?? ''}
          event="copy_chart_code"
          name={chart.name}
        />
        <Separator className="mx-0 hidden h-4 md:flex" orientation="vertical" />
        <ChartCodeViewer chart={chart}>{children}</ChartCodeViewer>
      </div>
    </div>
  )
}

function ChartTitle({ chart }: { chart: Block }) {
  const { categories } = chart

  if (!categories?.length) {
    return null
  }

  if (categories.includes('charts-line')) {
    return (
      <>
        <LineChart aria-hidden="true" /> Chart
      </>
    )
  }

  if (categories.includes('charts-bar')) {
    return (
      <>
        <BarChartBig aria-hidden="true" /> Chart
      </>
    )
  }

  if (categories.includes('charts-pie')) {
    return (
      <>
        <PieChart aria-hidden="true" /> Chart
      </>
    )
  }

  if (categories.includes('charts-area')) {
    return (
      <>
        <AreaChart aria-hidden="true" /> Chart
      </>
    )
  }

  if (categories.includes('charts-radar')) {
    return (
      <>
        <Hexagon aria-hidden="true" /> Chart
      </>
    )
  }

  if (categories.includes('charts-radial')) {
    return (
      <>
        <Radar aria-hidden="true" /> Chart
      </>
    )
  }

  if (categories.includes('charts-tooltip')) {
    return (
      <>
        <MousePointer2 aria-hidden="true" />
        Tooltip
      </>
    )
  }

  return categories[1]
}
