import { createFileRoute, notFound } from '@tanstack/react-router'
import * as React from 'react'
import { BlockDisplay } from '~/components/blocks/block-display'
import { BLOCK_CATEGORIES, blockData, blockNames } from '~/lib/registry-data'

export const Route = createFileRoute('/_app/blocks/$')({
  component: BlocksCategoryPage,
  loader: async ({ params }) => {
    const categories = params._splat?.split('/').filter(Boolean) ?? []
    if (!categories.every((category) => BLOCK_CATEGORIES.includes(category))) throw notFound()
    const names = await blockNames(categories)
    await Promise.all(names.map(blockData))
    return { names }
  },
})

function BlocksCategoryPage() {
  const { names } = Route.useLoaderData()
  return (
    <div className="flex flex-col gap-12 md:gap-24">
      {names.map((name, index) => (
        <React.Suspense fallback={null} key={name}>
          <BlockDisplay eager={index === 0} name={name} />
        </React.Suspense>
      ))}
    </div>
  )
}
