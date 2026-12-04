import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkSheet() {
  return (
    <BenchmarkPanels
      module="sheet"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one sheet', title: 'Open' },
        { metric: 'close', note: 'one sheet', title: 'Close' },
      ]}
    />
  )
}
