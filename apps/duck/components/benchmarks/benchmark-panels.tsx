import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@gentleduck/registry-ui/chart'
import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from 'recharts'
import sizes from '~/data/benchmarks/primitives.json'
import runtime from '~/data/benchmarks/primitives-runtime.json'

const LIBRARIES = [
  ['duck', 'gentleduck'],
  ['radix', 'Radix'],
  ['baseui', 'Base UI'],
  ['react-aria', 'React Aria'],
  ['ark', 'Ark UI'],
  ['headless', 'Headless UI'],
  ['cmdk', 'cmdk'],
  ['input-otp', 'input-otp'],
  ['vaul', 'vaul'],
  ['react-day-picker', 'react-day-picker'],
] as const

type Library = (typeof LIBRARIES)[number][0]

/** A panel with no `metric` charts the gzipped size. */
export interface IBenchmarkPanel {
  title: string
  note: string
  metric?: string
}

interface IPanel {
  title: string
  note: string
  better: string
  unit: string
  values: Partial<Record<Library, number>>
  samples?: number
}

interface IRow {
  library: string
  value: number
  duck: boolean
}

const config = { duck: { color: 'var(--chart-1)', label: 'gentleduck' } } satisfies ChartConfig

// Set on the bar, not in the config: ChartContainer's colour allowlist drops a `color-mix()`.
const RIVAL = 'color-mix(in oklch, var(--muted-foreground) 65%, var(--card))'

const { environment } = runtime

// The least a panel's longest bar is drawn at; a panel narrower than its names, figures and this goes under the one
// before it rather than beside it.
const BAR_ROOM = 48

function panelsOf(module: string, specs: IBenchmarkPanel[]): IPanel[] {
  const bytes = sizes.components.find((component) => component.module === module)?.bytes ?? {}
  const times = runtime.results.find((result) => result.module === module)?.metrics ?? []
  return specs.map(({ metric, note, title }) => {
    if (!metric) return { better: 'smaller', note, title, unit: 'KB', values: bytes }
    const timed = times.find((entry) => entry.metric === metric)
    return { better: 'faster', note, samples: timed?.samples, title, unit: 'ms', values: timed?.ms ?? {} }
  })
}

// "12 rounds", or "12 rounds, or of 240 for Open and Close," where panels were sampled differently.
function roundsOf(panels: IPanel[]) {
  const groups = new Map<number, string[]>()
  for (const { samples, title } of panels) {
    if (samples !== undefined) groups.set(samples, [...(groups.get(samples) ?? []), title])
  }
  const [[first] = [], ...rest] = groups
  return rest.reduce(
    (text, [samples, titles]) => `${text}, or of ${samples} for ${titles.join(' and ')},`,
    `${first} rounds`,
  )
}

function format(value: number, unit: string) {
  return unit === 'KB' ? `${(value / 1024).toFixed(1)} KB` : `${value.toFixed(value < 10 ? 2 : 1)} ${unit}`
}

// A 12px character of the docs' monospace face is 7.2px wide; a name sits 8px in from its column's edge, and a
// figure 8px out from its bar's end.
function textWidth(text: string) {
  return Math.ceil(text.length * 7.2) + 12
}

function marginsOf(panel: IPanel, rows: IRow[]) {
  return {
    figure: Math.max(64, ...rows.map((row) => textWidth(format(row.value, panel.unit)))),
    label: Math.max(96, ...rows.map((row) => textWidth(row.library))),
  }
}

function rowsOf(panel: IPanel): IRow[] {
  return LIBRARIES.flatMap(([library, name]) => {
    const value = panel.values[library]
    return value === undefined ? [] : [{ duck: library === 'duck', library: name, value }]
  }).sort((a, b) => a.value - b.value)
}

function lead(panel: IPanel, rows: IRow[]) {
  const duck = rows.find((row) => row.duck)
  const next = rows.find((row) => !row.duck)
  if (!duck || !next) return ''
  return duck.value <= next.value
    ? `${(next.value / duck.value).toFixed(2)}x ${panel.better} than ${next.library}`
    : `${next.library} is ${(duck.value / next.value).toFixed(2)}x ${panel.better}`
}

function Readout({ row, duck, unit }: { row: IRow; duck: number; unit: string }) {
  return (
    <div className="grid min-w-36 gap-1">
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{row.library}</span>
        <span className="font-medium font-mono text-foreground tabular-nums">{format(row.value, unit)}</span>
      </div>
      {row.duck ? null : (
        <span className="text-muted-foreground tabular-nums">{(row.value / duck).toFixed(2)}x gentleduck's</span>
      )}
    </div>
  )
}

function Panel({ panel }: { panel: IPanel }) {
  const rows = rowsOf(panel)
  const duck = rows.find((row) => row.duck)?.value ?? 1
  const { figure, label } = marginsOf(panel, rows)

  return (
    <figure className="m-0 grid gap-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="font-medium text-foreground text-sm">
          {panel.title} <span className="font-normal text-muted-foreground">{panel.note}</span>
        </span>
        <span className="text-muted-foreground text-xs tabular-nums">{lead(panel, rows)}</span>
      </figcaption>
      <ChartContainer className="aspect-auto w-full" config={config} style={{ height: rows.length * 28 }}>
        <BarChart
          accessibilityLayer
          data={rows}
          layout="vertical"
          margin={{ bottom: 0, left: 0, right: figure, top: 0 }}>
          <XAxis dataKey="value" domain={[0, 'dataMax']} hide type="number" />
          <YAxis
            axisLine={false}
            dataKey="library"
            tick={({ x, y, payload }) => (
              <text
                dy={4}
                fontSize={12}
                style={
                  payload.value === 'gentleduck'
                    ? { fill: 'var(--foreground)', fontWeight: 600 }
                    : { fill: 'var(--muted-foreground)' }
                }
                textAnchor="end"
                x={x}
                y={y}>
                {payload.value}
              </text>
            )}
            interval={0}
            tickLine={false}
            type="category"
            width={label}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(_value, _name, item) => <Readout duck={duck} row={item.payload} unit={panel.unit} />}
                hideLabel
              />
            }
            cursor={false}
          />
          <Bar activeBar={{ fillOpacity: 0.8 }} barSize={16} dataKey="value" radius={[0, 4, 4, 0]}>
            {rows.map((row) => (
              <Cell fill={row.duck ? 'var(--color-duck)' : RIVAL} key={row.library} />
            ))}
            <LabelList
              content={({ height, value, width, x, y }) => (
                <text
                  className="fill-foreground tabular-nums"
                  dominantBaseline="central"
                  fontSize={12}
                  x={Number(x) + Number(width) + 8}
                  y={Number(y) + Number(height) / 2}>
                  {format(Number(value), panel.unit)}
                </text>
              )}
              dataKey="value"
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    </figure>
  )
}

export function BenchmarkPanels({ module, panels: specs }: { module: string; panels: IBenchmarkPanel[] }) {
  const panels = panelsOf(module, specs)
  const narrowest = Math.max(
    ...panels.map((panel) => {
      const { figure, label } = marginsOf(panel, rowsOf(panel))
      return label + figure + BAR_ROOM
    }),
  )

  return (
    <div className="grid w-full max-w-3xl gap-8 p-2">
      <div
        className="grid gap-8"
        style={{
          gridTemplateColumns: `repeat(auto-fit, minmax(max(min(${narrowest}px, 100%), calc(50% - 1rem)), 1fr))`,
        }}>
        {panels.map((panel) => (
          <Panel key={panel.title} panel={panel} />
        ))}
      </div>
      <p className="m-0 text-muted-foreground text-xs">
        Lower is better. Times are medians of {roundsOf(panels)} on {environment.browser}, React {environment.react},{' '}
        {environment.cpu}.
      </p>
    </div>
  )
}
