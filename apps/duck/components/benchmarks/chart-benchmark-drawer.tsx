import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkDrawer() {
  return <BenchmarkPanels module="drawer" panels={[{ note: 'gzipped', title: 'Size' }]} />
}
