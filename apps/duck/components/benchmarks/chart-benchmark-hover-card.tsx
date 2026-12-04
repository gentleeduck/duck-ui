import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkHoverCard() {
  return (
    <BenchmarkPanels
      module="hover-card"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one card', title: 'Open' },
        { metric: 'close', note: 'one card', title: 'Close' },
      ]}
    />
  )
}
