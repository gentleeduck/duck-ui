import { cn } from '@gentleduck/libs/cn'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as React from 'react'
import { ChartDisplay } from '~/components/charts/chart-display'
import { CHART_TYPES, type ChartType } from '~/config/chart-types'
import { charts } from '~/config/charts'
import { breadcrumbs, pageHead } from '~/config/metadata'
import { siteConfig } from '~/config/site'
import { blockData } from '~/lib/registry-data'

export const Route = createFileRoute('/_app/charts/$type')({
  component: ChartPage,
  head: ({ params }) => {
    const name = params.type.charAt(0).toUpperCase() + params.type.slice(1)
    const title = params.type === 'tooltip' ? 'Chart Tooltips' : `${name} Charts`
    const path = `/charts/${params.type}`
    const head = pageHead({
      description: `${name} charts built on Recharts, responsive and themeable, with the code for each one ready to copy.`,
      path,
      title,
    })
    const trail = [
      { name: siteConfig.name, path: '/' },
      { name: 'Charts', path: '/charts' },
      { name: title, path },
    ]
    return { ...head, scripts: [breadcrumbs(trail)] }
  },
  loader: async ({ params }) => {
    if (!(CHART_TYPES as readonly string[]).includes(params.type)) throw notFound()
    // Imported here, not at the top, so the charts and recharts stay out of every other page's bundle.
    const { charts: chartGroups } = await import('~/config/charts')
    await Promise.all(chartGroups[params.type as ChartType].map((chart) => blockData(chart.id)))
  },
})

function ChartPage() {
  const { type } = Route.useParams()
  const chartList = charts[type as ChartType]

  return (
    <div className="grid flex-1 gap-12 pb-16 lg:gap-24 lg:pb-24">
      <h2 className="sr-only">{type.charAt(0).toUpperCase() + type.slice(1)} Charts</h2>
      <div className="grid flex-1 scroll-mt-20 items-stretch gap-10 md:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:gap-10">
        {chartList.slice(0, 12).map((chart) => (
          <React.Suspense fallback={null} key={chart.id}>
            <ChartDisplay className={cn(chart.fullWidth && 'md:col-span-2 lg:col-span-3')} name={chart.id}>
              <chart.component />
            </ChartDisplay>
          </React.Suspense>
        ))}
      </div>
    </div>
  )
}
