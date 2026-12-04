import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkCalendarPrimitive() {
  return (
    <BenchmarkPanels
      module="calendar"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'update x100', note: 'a hundred move their pick', title: 'Update' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
