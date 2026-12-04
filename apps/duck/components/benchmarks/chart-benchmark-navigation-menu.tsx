import { BenchmarkPanels } from './benchmark-panels'

export default function ChartBenchmarkNavigationMenu() {
  return (
    <BenchmarkPanels
      module="navigation-menu"
      panels={[
        { note: 'gzipped', title: 'Size' },
        { metric: 'mount x100', note: 'a hundred at once', title: 'Mount' },
        { metric: 'update x100', note: 'a hundred switch menus', title: 'Update' },
        { metric: 'unmount x100', note: 'a hundred at once', title: 'Unmount' },
      ]}
    />
  )
}
