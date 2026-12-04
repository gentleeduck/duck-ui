import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkTooltip() {
  return (
    <BenchmarkPanels
      module="tooltip"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one tooltip', title: 'Open' },
        { metric: 'close', note: 'one tooltip', title: 'Close' },
      ]}
    />
  )
}
