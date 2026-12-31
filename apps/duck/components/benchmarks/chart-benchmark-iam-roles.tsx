import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@gentleduck/registry-ui/chart'
import * as React from 'react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import data from '~/data/benchmarks/iam.json'
import { ChartTabs } from './chart-tabs'

const tabs = ['Plain grant', 'Grant with a condition'] as const
type Tab = (typeof tabs)[number]

const config = {
  v513: { label: '5.13.0', color: 'var(--chart-3)' },
  v600: { label: '6.0.0', color: 'var(--chart-2)' },
  v610: { label: '6.1.0', color: 'var(--chart-1)' },
} satisfies ChartConfig

const ticks = [100, 1_000, 10_000, 100_000, 1_000_000]
const tick = (v: number) => (v >= 1_000_000 ? `${v / 1_000_000} ms` : v >= 1_000 ? `${v / 1_000} us` : `${v} ns`)

export default function IamRoleScaling() {
  const [tab, setTab] = React.useState<Tab>('Plain grant')
  const rows = tab === 'Plain grant' ? data.roleScaling.plain : data.roleScaling.conditional

  return (
    <div className="w-full">
      <ChartTabs tabs={tabs} activeTab={tab} onTabChange={setTab} />
      <p className="mb-3 text-muted-foreground text-xs">
        Time of one cached engine.can() for a person holding three roles, by roles defined. Log scale, lower is better.
      </p>
      <ChartContainer className="h-[380px] w-full" config={config}>
        <LineChart data={rows} margin={{ left: 10, right: 20, top: 10, bottom: 10 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="roles" tickLine={false} axisLine={false} fontSize={11} />
          <YAxis
            scale="log"
            domain={[100, 2_000_000]}
            ticks={ticks}
            tickFormatter={tick}
            tickLine={false}
            axisLine={false}
            fontSize={10}
            width={60}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) =>
                  `${config[name as keyof typeof config].label}: ${Number(value).toLocaleString()} ns`
                }
              />
            }
          />
          <ChartLegend content={<ChartLegendContent />} />
          {(['v513', 'v600', 'v610'] as const).map((key) => (
            <Line
              key={key}
              dataKey={key}
              type="monotone"
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ChartContainer>
    </div>
  )
}
