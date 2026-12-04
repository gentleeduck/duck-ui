import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkProgress() {
  return (
    <BenchmarkPanels
      module="progress"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'update x100', note: 'a hundred change value', title: 'Update' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
