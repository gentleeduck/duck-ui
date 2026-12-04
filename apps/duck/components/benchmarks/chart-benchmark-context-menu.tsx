import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkContextMenu() {
  return (
    <BenchmarkPanels
      module="context-menu"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one menu', title: 'Open' },
        { metric: 'close', note: 'one menu', title: 'Close' },
      ]}
    />
  )
}
