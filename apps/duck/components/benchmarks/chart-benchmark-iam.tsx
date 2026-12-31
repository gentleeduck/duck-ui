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
  v600: { label: '6.0.0', color: 'var(--chart-3)' },
  v610: { label: '6.1.0', color: 'var(--chart-1)' },
} satisfies ChartConfig

export default function IamBundleSizes() {
  return (
    <div className="w-full">
      <p className="mb-3 text-muted-foreground text-xs">
        Gzipped KB an app ships for each import, bundled and minified by esbuild, on 6.0.0 and 6.1.0. Lower is better.
      </p>
      <ChartContainer className="h-[580px] w-full" config={config}>
        <BarChart data={data.importSizes} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
          <CartesianGrid horizontal={false} />
          <YAxis dataKey="name" type="category" width={170} tickLine={false} axisLine={false} fontSize={11} />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            fontSize={10}
            tickFormatter={(v: number) => `${v} KB`}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                indicator="dashed"
                formatter={(value, name) => `${config[name as keyof typeof config].label}: ${value} KB`}
              />
            }
          />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="v600" fill="var(--color-v600)" radius={[0, 4, 4, 0]} barSize={8} />
          <Bar dataKey="v610" fill="var(--color-v610)" radius={[0, 4, 4, 0]} barSize={8} />
        </BarChart>
      </ChartContainer>
    </div>
  )
}
