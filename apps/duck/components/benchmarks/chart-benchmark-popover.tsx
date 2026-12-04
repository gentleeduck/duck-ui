import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkPopover() {
  return (
    <BenchmarkPanels
      module="popover"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one popover', title: 'Open' },
        { metric: 'close', note: 'one popover', title: 'Close' },
      ]}
    />
  )
}
