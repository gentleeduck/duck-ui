import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkSelect() {
  return (
    <BenchmarkPanels
      module="select"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one select', title: 'Open' },
        { metric: 'close', note: 'one select', title: 'Close' },
      ]}
    />
  )
}
