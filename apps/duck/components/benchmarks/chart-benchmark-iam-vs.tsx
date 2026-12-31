import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@gentleduck/registry-ui/chart'
import * as React from 'react'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import data from '~/data/benchmarks/iam.json'
import { ChartTabs } from './chart-tabs'

const tabs = ['engine.can()', 'Rule matching', 'Bundle size'] as const
type Tab = (typeof tabs)[number]

const config = {
  value: { label: 'Value', color: 'var(--chart-3)' },
} satisfies ChartConfig

const views: Record<
  Tab,
  { rows: { name: string; value: number; duck: boolean }[]; unit: string; note: string; log: boolean }
> = {
  'engine.can()': {
    rows: data.engine.map((r) => ({ name: r.name, value: r.ns, duck: r.duck })),
    unit: 'ns',
    note: 'One cached check through the whole engine, against a CASL ability built beforehand. Lower is better.',
    log: false,
  },
  'Rule matching': {
    rows: data.matcher.map((r) => ({ name: r.name, value: r.ns, duck: r.duck })),
    unit: 'ns',
    note: 'One role check against rules each library already holds, no engine around it. Log scale, lower is better.',
    log: true,
  },
  'Bundle size': {
    rows: data.librarySizes.map((r) => ({ name: r.name, value: r.kb, duck: r.duck })),
    unit: 'KB',
    note: "Gzipped, bundled the same way, with each library's own dependencies. Lower is better.",
    log: false,
  },
}

export default function IamVsLibraries() {
  const [tab, setTab] = React.useState<Tab>('engine.can()')
  const view = views[tab]

  return (
    <div className="w-full">
      <ChartTabs tabs={tabs} activeTab={tab} onTabChange={setTab} />
      <p className="mb-3 text-muted-foreground text-xs">{view.note}</p>
      <ChartContainer className="h-[380px] w-full" config={config}>
        <BarChart data={view.rows} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
          <CartesianGrid horizontal={false} />
          <YAxis dataKey="name" type="category" width={180} tickLine={false} axisLine={false} fontSize={11} />
          <XAxis
            type="number"
            scale={view.log ? 'log' : 'auto'}
            domain={view.log ? [5, 5_000] : [0, 'auto']}
            ticks={view.log ? [10, 100, 1_000] : undefined}
            allowDataOverflow={view.log}
            tickLine={false}
            axisLine={false}
            fontSize={10}
            tickFormatter={(v: number) => `${v.toLocaleString()} ${view.unit}`}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel={false}
                formatter={(value) => `${Number(value).toLocaleString()} ${view.unit}`}
              />
            }
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={14}>
            {view.rows.map((row) => (
              <Cell key={row.name} fill={row.duck ? 'var(--chart-1)' : 'var(--chart-3)'} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  )
}
