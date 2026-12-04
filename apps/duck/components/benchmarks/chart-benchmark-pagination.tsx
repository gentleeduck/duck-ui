import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkPagination() {
  return (
    <BenchmarkPanels
      module="pagination"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'update x100', note: 'a hundred change page', title: 'Update' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
