'use client'

import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@gentleduck/registry-ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'

const chartData = [
  { desktop: 186, mobile: 80, month: 'January' },
  { desktop: 305, mobile: 200, month: 'February' },
  { desktop: 237, mobile: 120, month: 'March' },
  { desktop: 73, mobile: 190, month: 'April' },
]

const chartConfig = {
  desktop: { color: 'var(--chart-1)', label: 'Desktop' },
  mobile: { color: 'var(--chart-2)', label: 'Mobile' },
} satisfies ChartConfig

export default function Chart8() {
  return (
    <ChartContainer
      aria-label="Desktop and mobile visitors by month"
      className="h-64 w-full max-w-md"
      config={chartConfig}>
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis axisLine={false} dataKey="month" tickFormatter={(value: string) => value.slice(0, 3)} tickLine={false} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" label="Visitors this month" />} cursor={false} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}
