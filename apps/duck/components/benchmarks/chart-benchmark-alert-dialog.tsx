import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkAlertDialog() {
  return (
    <BenchmarkPanels
      module="alert-dialog"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred, closed', title: 'Mount' },
        { metric: 'open', note: 'one dialog', title: 'Open' },
        { metric: 'close', note: 'one dialog', title: 'Close' },
      ]}
    />
  )
}
