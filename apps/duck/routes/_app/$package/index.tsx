import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import * as React from 'react'
import { LANDING_HEADS } from '~/config/landing-heads'
import { pageHead } from '~/config/metadata'
import { installModule, landingModule } from '~/lib/docs'

export const Route = createFileRoute('/_app/$package/')({
  loader: async ({ params }) => {
    if (params.package === 'www')
      throw redirect({ statusCode: 301, to: '/$package/$', params: { _splat: 'introduction', package: 'www' } })
    await Promise.all([landingModule(params.package), installModule(params.package)])
    const head = LANDING_HEADS[params.package]
    if (!head) throw notFound()
    return { head }
  },
  head: ({ loaderData, params }) => (loaderData ? pageHead({ ...loaderData.head, path: `/${params.package}` }) : {}),
  component: PackageLandingPage,
})

function PackageLandingPage() {
  const { package: name } = Route.useParams()
  const { default: Landing } = React.use(landingModule(name))
  return <Landing />
}
