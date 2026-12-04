import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkCommand() {
  return (
    <BenchmarkPanels
      module="command"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'type x100', note: 'a hundred filter to one match', title: 'Type' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
