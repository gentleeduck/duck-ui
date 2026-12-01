'use client'

import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent } from '@gentleduck/registry-ui/chart'
import { Pie, PieChart } from 'recharts'

const chartData = [
  { browser: 'chrome', fill: 'var(--color-chrome)', visitors: 275 },
  { browser: 'safari', fill: 'var(--color-safari)', visitors: 200 },
  { browser: 'firefox', fill: 'var(--color-firefox)', visitors: 187 },
  { browser: 'edge', fill: 'var(--color-edge)', visitors: 173 },
]

const chartConfig = {
  chrome: { color: 'var(--chart-1)', label: 'Chrome' },
  edge: { color: 'var(--chart-4)', label: 'Edge' },
  firefox: { color: 'var(--chart-3)', label: 'Firefox' },
  safari: { color: 'var(--chart-2)', label: 'Safari' },
  visitors: { label: 'Visitors' },
} satisfies ChartConfig

export default function Chart10() {
  return (
    <ChartContainer aria-label="Visitors by browser" className="mx-auto aspect-square h-72" config={chartConfig}>
      <PieChart>
        <Pie data={chartData} dataKey="visitors" nameKey="browser" />
        <ChartLegend content={<ChartLegendContent nameKey="browser" verticalAlign="top" />} verticalAlign="top" />
      </PieChart>
    </ChartContainer>
  )
}
