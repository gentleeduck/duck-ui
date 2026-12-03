import { createFileRoute, notFound } from '@tanstack/react-router'
import { RegistryPreview } from '~/components/registry-preview'
import { pageHead } from '~/config/metadata'
import { registryIndex } from '~/lib/registry-data'

export const Route = createFileRoute('/view/$name')({
  loader: async ({ params }) => {
    const item = (await registryIndex()).find((entry) => entry.name === params.name)
    if (!item) throw notFound()
    return { item }
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({
          description: loaderData.item.description,
          path: `/view/${loaderData.item.name}`,
          noindex: true,
          title: loaderData.item.name,
          type: 'article',
        })
      : {},
  component: ViewPage,
})

// A block fills the page it is framed in. An example sits as it does in its preview, centred with room around it, since
// some draw past their own box: a carousel's arrows sit 48px outside it.
function ViewPage() {
  const { item } = Route.useLoaderData()
  if (item.type === 'registry:block') return <RegistryPreview name={item.name} />
  return (
    <main className="items-center-safe justify-center-safe flex min-h-svh w-full p-10">
      <RegistryPreview name={item.name} />
    </main>
  )
}
