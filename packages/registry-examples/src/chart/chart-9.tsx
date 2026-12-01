'use client'

import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@gentleduck/registry-ui/chart'
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts'

const chartData = [
  { month: 'January', visitors: 186 },
  { month: 'February', visitors: 305 },
  { month: 'March', visitors: 237 },
  { month: 'April', visitors: 273 },
  { month: 'May', visitors: 209 },
]

const chartConfig = { visitors: { color: 'var(--chart-1)', label: 'Visitors' } } satisfies ChartConfig

export default function Chart9() {
  return (
    <ChartContainer aria-label="Visitors by month" className="h-64 w-full max-w-md" config={chartConfig}>
      <LineChart accessibilityLayer data={chartData} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis axisLine={false} dataKey="month" tickFormatter={(value: string) => value.slice(0, 3)} tickLine={false} />
        <ChartTooltip
          content={<ChartTooltipContent color="var(--chart-2)" hideLabel indicator="dashed" />}
          cursor={false}
        />
        <Line dataKey="visitors" dot={false} stroke="var(--color-visitors)" strokeWidth={2} type="monotone" />
      </LineChart>
    </ChartContainer>
  )
}
