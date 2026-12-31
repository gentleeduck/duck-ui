import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@gentleduck/registry-ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import data from '~/data/benchmarks/iam.json'

const config = {
  v513: { label: '5.13.0', color: 'var(--chart-5)' },
  v600: { label: '6.0.0', color: 'var(--chart-3)' },
  v610: { label: '6.1.0', color: 'var(--chart-1)' },
} satisfies ChartConfig

export default function IamReleases() {
  return (
    <div className="w-full">
      <p className="mb-3 text-muted-foreground text-xs">
        Time of one call with three roles held, in nanoseconds, on each release. Lower is better.
      </p>
      <ChartContainer className="h-[540px] w-full" config={config}>
        <BarChart data={data.calls} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
          <CartesianGrid horizontal={false} />
          <YAxis dataKey="name" type="category" width={240} tickLine={false} axisLine={false} fontSize={11} />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            fontSize={10}
            tickFormatter={(v: number) => `${v.toLocaleString()} ns`}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                indicator="dashed"
                formatter={(value, name) =>
                  `${config[name as keyof typeof config].label}: ${Number(value).toLocaleString()} ns`
                }
              />
            }
          />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="v513" fill="var(--color-v513)" radius={[0, 4, 4, 0]} barSize={8} />
          <Bar dataKey="v600" fill="var(--color-v600)" radius={[0, 4, 4, 0]} barSize={8} />
          <Bar dataKey="v610" fill="var(--color-v610)" radius={[0, 4, 4, 0]} barSize={8} />
        </BarChart>
      </ChartContainer>
    </div>
  )
}
