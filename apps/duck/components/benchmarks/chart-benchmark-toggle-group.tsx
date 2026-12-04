import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkToggleGroup() {
  return (
    <BenchmarkPanels
      module="toggle-group"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'update x100', note: 'a hundred switch items', title: 'Update' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
