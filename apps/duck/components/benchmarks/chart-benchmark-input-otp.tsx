import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkInputOtp() {
  return (
    <BenchmarkPanels
      module="input-otp"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'update x100', note: 'a hundred fill two more digits', title: 'Update' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
